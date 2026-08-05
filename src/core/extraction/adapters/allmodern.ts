import type { Item } from '@/core/geometry';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * AllModern (owned by Wayfair, same commerce platform family as wayfair.com,
 * which a previous investigation found hard-blocked by PerimeterX/Cloudflare
 * on the very first request) is a Next.js App Router storefront. Unlike
 * wayfair.com, AllModern's product pages were fetchable via plain `curl` with
 * a mobile Safari UA with no CAPTCHA/interstitial across three separate
 * requests — PerimeterX client script tags (`window._px`) are present on the
 * page but nothing blocked the fetch itself.
 *
 * The raw HTML has no schema.org `Product` JSON-LD block (only `WebSite` and
 * `BreadcrumbList` nodes), so the generic extractor in parse-product-page.ts
 * finds nothing. The page *is* server-rendered, but as React Server
 * Component ("RSC flight") data: `self.__next_f.push([1, "<escaped JSON
 * string>"])` script tags carry the real payload as one giant JSON-encoded
 * string (the same pattern as adapters/rooms-to-go.ts's embedded flight
 * payload, just as the *primary* data source here rather than a
 * cross-check). Inside that escaped string sits a
 * `"structuredDimensions":[{"key":"Overall Dimensions","value":"32'' H X
 * 90'' W X 38.58'' D",...}, ...]` array alongside `"displayListingId":"<SKU>"`
 * — the SKU embedded in every product page's URL (e.g.
 * `...-kkah1369.html` -> `KKAH1369`). Because the escaping is a single JSON
 * layer applied once (the literal bytes on the wire contain real `\"`
 * two-character sequences), this can be regexed directly out of the raw HTML
 * text without a full JSON-in-JSON parse.
 *
 * `displayListingId` for the primary product recurs densely throughout the
 * page (27 times on one fixture page) but "Overall Dimensions" is a single,
 * disambiguated key. As a defense-in-depth check against ever picking up a
 * *different* listing's dimensions block (e.g. a "frequently bought
 * together" carousel item, not observed in practice but not ruled out
 * either), this adapter requires the URL's own SKU to appear within a short
 * window immediately before the matched "Overall Dimensions" entry — on both
 * verified pages the real gap was ~250-256 characters, so a 1000-character
 * window is generous headroom without being so wide it could span into an
 * unrelated block.
 *
 * AllModern's "W" (side-to-side) maps directly onto our `l`, "D"
 * (front-to-back) onto our `d`, "H" onto our `h" — no axis remapping needed.
 * Values are the literal number before a `''` (double-prime) mark, already
 * in inches — confirmed by the "W" value equalling the number in the
 * product's own name (e.g. "Ives 90'' ..." has W 90) on both pages checked.
 *
 * Price was *not* found anywhere in the static HTML as JSON (no
 * `currentPrice`/`listPrice`/`salePriceRange` field), but the human-visible
 * current price **is** server-rendered as plain HTML (not JSON-escaped) in a
 * `data-test-id="PriceDisplay"` span. The first such span on the page is the
 * live/current price (`StandardPricingPrice-PRIMARY`); when a strikethrough
 * "was" price exists it renders as a *second* `PriceDisplay` span
 * (`StandardPricingPrice-PREVIOUS`, wrapped in `<s>`) later in the markup —
 * confirmed against the Ives fixture, which has both ($1,499 primary /
 * $1,699 previous). Taking the first match is therefore always the current,
 * payable price.
 *
 * Verified against two real, live product pages on 2026-08-05 via `curl`
 * with a mobile Safari UA (three total fetches made; a third guessed URL
 * 301-redirected to a category search page because that product had been
 * discontinued/re-slugged — not chased further, in keeping with keeping
 * request volume low):
 *  - AllModern Ives 90'' Upholstered Deep Sofa (SKU KKAH1369) —
 *    allmodern.com/furniture/pdp/allmodern-ives-90-upholstered-deep-sofa-kkah1369.html
 *    -> structuredDimensions "Overall Dimensions": "32'' H X 90'' W X
 *    38.58'' D", h1 name "Ives 90'' Upholstered Deep Sofa", price "$1,499".
 *    W=90 matches the "90" in both the h1 and the page <title>.
 *  - AllModern Moab 81'' Upholstered Sofa (SKU A000252337) —
 *    allmodern.com/furniture/pdp/allmodern-moab-81-upholstered-sofa-a000252337.html
 *    -> "Overall Dimensions": "29'' H X 81'' W X 36'' D", h1 name "Moab 81''
 *    Upholstered Sofa", price "$1,499". W=81 matches the "81" in the h1.
 * Both pages had exactly one "Overall Dimensions" key, so the SKU-proximity
 * guard was not load-bearing for these two fixtures specifically — it is
 * kept as a safety margin rather than a proven necessity.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractAllModern(url: string): Promise<ExtractedProduct | null> {
  try {
    const parsed = new URL(url);
    const filename = parsed.pathname.split('/').filter(Boolean).pop();
    if (!filename) return null;
    const sku = filename.replace(/\.html?$/i, '').split('-').pop();
    if (!sku) return null;

    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;

    return extractFromHtml(await res.text(), sku.toUpperCase());
  } catch {
    return null;
  }
}

// The real observed gap between a "displayListingId" anchor and its
// following "Overall Dimensions" entry was ~250-256 chars on both verified
// pages; unrelated repeats of the same SKU elsewhere on the page were
// hundreds of thousands of characters away, so this window cleanly separates
// "the block this dimensions entry actually belongs to" from noise.
const SKU_PROXIMITY_WINDOW = 1000;

// Matches the literal two-character `\"` sequences that appear in the raw
// HTML bytes (the RSC flight payload is a JSON-escaped string embedded in a
// script tag) rather than real HTML-attribute quotes.
const DIMENSIONS_VALUE_PATTERN = /"key\\":\\"Overall Dimensions\\",\\"value\\":\\"([^\\]*)\\"/g;

export function extractFromHtml(html: string, sku: string): ExtractedProduct | null {
  const anchor = `displayListingId\\":\\"${sku}`;

  for (const match of html.matchAll(DIMENSIONS_VALUE_PATTERN)) {
    const index = match.index ?? -1;
    if (index < 0) continue;

    const precedingScope = html.slice(Math.max(0, index - SKU_PROXIMITY_WINDOW), index);
    if (!precedingScope.includes(anchor)) continue;

    const item = parseDimensions(match[1]);
    if (!item) continue;

    return {
      name: extractName(html) ?? 'Item',
      retailer: 'AllModern',
      price: extractPrice(html),
      item,
    };
  }
  return null;
}

/** Parses AllModern's `<n>'' H X <n>'' W X <n>'' D` string (order not assumed) into l/d/h. */
function parseDimensions(value: string): Item | null {
  const values: Partial<Record<'H' | 'W' | 'D', number>> = {};

  for (const token of value.split(' X ')) {
    const match = /^([\d.]+)''\s*([HWD])$/.exec(token.trim());
    if (!match) continue;
    const num = parseFloat(match[1]);
    if (!Number.isFinite(num)) continue;
    values[match[2] as 'H' | 'W' | 'D'] = num;
  }

  if (values.W === undefined || values.D === undefined || values.H === undefined) return null;
  return { l: values.W, d: values.D, h: values.H };
}

const NAME_PATTERN = /data-rtl-id="listingHeaderNameHeading"[^>]*>([^<]*)</;

function extractName(html: string): string | undefined {
  const match = NAME_PATTERN.exec(html);
  return match ? decodeEntities(match[1]) : undefined;
}

// The first `PriceDisplay` span on the page is always the current/payable
// price (`StandardPricingPrice-PRIMARY`); a second one, if present, is a
// struck-through "was" price (`StandardPricingPrice-PREVIOUS`).
const PRICE_PATTERN = /data-test-id="PriceDisplay"[^>]*>([^<]*)</;

function extractPrice(html: string): string | undefined {
  const match = PRICE_PATTERN.exec(html);
  const text = match?.[1]?.trim();
  return text && /^\$[\d,]+(\.\d+)?$/.test(text) ? text : undefined;
}

/** The only entities observed in practice on product names are the doubled `&#x27;` inch mark and `&amp;`. */
function decodeEntities(text: string): string {
  return text.replace(/&#x27;/gi, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
}
