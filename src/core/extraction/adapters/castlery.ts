import type { Item } from '@/core/geometry';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Castlery product pages *do* ship a valid schema.org `Product` JSON-LD
 * block (unlike Floyd, it parses cleanly with `JSON.parse`) — but like Rooms
 * To Go, the generic path's `extractDimensions` only reads direct
 * `length`/`width`/`depth`/`height` fields, and Castlery has none of those.
 * Its overall dimensions are folded into a free-text `additionalProperty`
 * entry named "Dimension", e.g. `"W89.8\" x D44.9\" x H31.9\""`. So the
 * generic path finds the Product node but comes up with no usable numbers
 * and silently returns null.
 *
 * Two things make this retailer trickier than Rooms To Go, both confirmed
 * against real, live pages fetched with `curl` (mobile Safari UA) on
 * 2026-08-05 — no bot-detection interstitial hit on any request:
 *
 * 1. **Locale/units.** `castlery.com` serves multiple country storefronts on
 *    the *same* hostname, distinguished only by a path prefix
 *    (`/us/products/...` vs `/sg/products/...`, confirmed live — e.g.
 *    castlery.com/sg/products/hugg-nesting-rectangular-coffee-table). The US
 *    site reports inches with a literal `"` mark; the Singapore site reports
 *    **centimetres with no inch mark** at all, and even uses a different,
 *    incompatible Dimension string shape for multi-piece items (e.g.
 *    `"Table: W110 x D55 x H43.2cm; Ottoman: W55.5 x D53.5 x H39cm"`). The
 *    inch-anchored regex below wouldn't match that shape anyway (no `"`
 *    borders the numbers), but this adapter also explicitly refuses any URL
 *    whose path isn't `/us/...`, so a pasted non-US link fails closed
 *    instead of relying on the regex alone.
 *
 * 2. **Stale cache on size-variant selection.** Some products (e.g. Allura
 *    Dining Table, castlery.com/us/products/allura-dining-table) offer a
 *    genuine size option via a query string (`?length=2_2m`). Confirmed live:
 *    requesting that URL returns a page where `sku` and `price` correctly
 *    update to the 220cm/86.6"-long variant, but the page's *default*
 *    embedded `Dimension`/`general_dimensions` block still reports the
 *    180cm/70.9" variant's numbers — a real staleness bug on Castlery's
 *    side, not a parsing artifact (verified: the page separately embeds a
 *    second, correct `general_dimensions` block deep in a per-SKU
 *    `variants[].variant_properties` payload used to hydrate the visible
 *    "Length: 86.6"" radio option — the stale top-level block just never
 *    gets replaced). Reliably picking the right one of two disagreeing
 *    blocks would mean parsing that undocumented nested structure, which is
 *    far more fragile than it's worth. Instead — same principle as
 *    floydhome.com's adapter — this scans the *entire* raw HTML for every
 *    occurrence of the `"value":"W<num>" x D<num>" x H<num>""` shape
 *    (wherever it appears, top-level JSON-LD or embedded RSC state,
 *    tolerating either plain or backslash-escaped quotes so both contexts
 *    match the same pattern) and only returns a result when every occurrence
 *    on the page agrees. When they disagree (confirmed on the
 *    `?length=2_2m` URL — two distinct values found), it returns null rather
 *    than guessing. The plain default URL (no query string) has only ever
 *    been observed to embed one such block, so ordinary product links are
 *    unaffected.
 *
 * This same whole-page scan also naturally excludes L-shape sectionals,
 * whose "Dimension" string reports a compound width like
 * `"W116.3\"/72.4\" x D116.3\" x H32.1\""` (two widths — chaise arm vs. the
 * other side — because the item isn't a simple rectangular box). Confirmed
 * live on castlery.com/us/products/mori-performance-fabric-l-shape-sectional-sofa:
 * the `/` immediately after the first number means the text right after it
 * is never the closing quote the pattern requires, so the regex simply finds
 * no match on that page and this adapter (like the generic path) returns
 * null — correctly, since an L-shaped item has no single l/d/h box to report
 * in the first place.
 *
 * Verified straightforward (single, unambiguous, agreeing) cases, all in
 * inches, all matching the human-visible spec on the same page:
 *  - Dawson Sofa — castlery.com/us/products/dawson-sofa — `W89.8" x D44.9" x
 *    H31.9"`, one occurrence on the page. The 8 colour/fabric variants in
 *    `hasVariant` don't change these numbers (confirmed by refetching with a
 *    different `material` query param — dimensions unchanged).
 *  - Allura Dining Table, default URL (no query string) —
 *    castlery.com/us/products/allura-dining-table — `W70.9" x D37.4" x
 *    H29.9"`, one occurrence — matches the 180cm/default variant shown.
 * Castlery's "W" (side-to-side) maps directly onto our `l`, "D"
 * (front-to-back) onto our `d`, "H" onto our `h` — no axis remapping needed.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractCastlery(url: string): Promise<ExtractedProduct | null> {
  try {
    const parsed = new URL(url);
    // Castlery hosts multiple country storefronts on the same hostname,
    // distinguished only by path (see module JSDoc) — the US path is the
    // only locale verified to report inches. Fail closed on anything else
    // rather than risk silently treating centimetres as inches.
    if (!/^\/us\//i.test(parsed.pathname)) return null;

    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;

    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

const JSON_LD_PATTERN = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function extractFromHtml(html: string): ExtractedProduct | null {
  const product = findProductNode(html);
  if (!product) return null;

  const item = extractDimensions(html);
  if (!item) return null;

  return {
    name: typeof product.name === 'string' ? product.name : 'Item',
    retailer: 'Castlery',
    price: extractPrice(product.offers),
    item,
  };
}

function findProductNode(html: string): Record<string, unknown> | null {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    let block: unknown;
    try {
      block = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    if (!block || typeof block !== 'object') continue;
    const obj = block as Record<string, unknown>;
    if (obj['@type'] === 'Product') return obj;
  }
  return null;
}

// Matches `"value":"W<num>" x D<num>" x H<num>""` wherever it appears in the
// raw page — the plain JSON-LD block uses unescaped quotes, the embedded RSC
// state re-escapes them (one or more backslashes per quote, see module
// JSDoc), so `\*"` tolerates both in one pattern. Anchoring the closing
// quote directly on each number is what excludes L-shape sectionals' compound
// `W<num>"/<num>"` strings — the `/` there is never followed by the required
// quote, so the whole pattern fails to match at all.
const NUM = String.raw`(\d+(?:\.\d+)?)`;
const Q = String.raw`\\*"`;
const DIMENSION_PATTERN = new RegExp(
  `${Q}value${Q}:${Q}W${NUM}${Q}\\s*x\\s*D${NUM}${Q}\\s*x\\s*H${NUM}${Q}`,
  'g'
);

/**
 * Only trusts the result when every "W x D x H" occurrence found anywhere on
 * the page agrees — see module JSDoc on the confirmed stale-cache bug for
 * size-variant products. Disagreement means this static fetch can't tell
 * which variant's numbers are current, and a wrong number here is worse than
 * none for an app whose job is telling people whether it physically fits.
 */
function extractDimensions(html: string): Item | null {
  const seen = new Set<string>();
  let result: Item | null = null;

  for (const match of html.matchAll(DIMENSION_PATTERN)) {
    const l = parseFloat(match[1]);
    const d = parseFloat(match[2]);
    const h = parseFloat(match[3]);
    if (!Number.isFinite(l) || !Number.isFinite(d) || !Number.isFinite(h)) continue;

    seen.add(`${l}x${d}x${h}`);
    result = { l, d, h };
  }

  if (seen.size !== 1) return null;
  return result;
}

function extractPrice(offersField: unknown): string | undefined {
  const offers = Array.isArray(offersField) ? offersField[0] : offersField;
  if (offers && typeof offers === 'object' && 'price' in offers) {
    const price = (offers as Record<string, unknown>).price;
    return typeof price === 'string' || typeof price === 'number' ? `$${price}` : undefined;
  }
  return undefined;
}
