import type { Item } from '@/core/geometry';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Floyd (floydhome.com) is a Shopify storefront. Its product pages *do* ship
 * a schema.org `Product` JSON-LD block, but that block never carries
 * length/width/depth/height fields on any product checked — only weight per
 * variant (`itemOffered.weight`). So the generic path in
 * parse-product-page.ts always returns null for Floyd. Worse, the JSON-LD
 * block itself fails `JSON.parse` on every product checked (its
 * `description` field contains raw, unescaped newlines, which is invalid
 * JSON) — this adapter never JSON.parses that block; name/price are pulled
 * with small anchored regexes instead.
 *
 * The real dimensions live as hand-authored rich text inside a "Dimensions"
 * accordion, e.g. `<strong>Overall:</strong> 86&quot;W x 34&quot;D x
 * 32&quot;H`. This text is **not** consistently formatted site-wide: the
 * label order and even the HTML entity used for the inch mark varies by
 * product (confirmed `&quot;`, `&rdquo;`, and W/D/H appearing in different
 * orders across product types) — so this adapter parses each `W`/`D`/`H`
 * token by its letter suffix rather than by position, which is
 * order-independent.
 *
 * Far more importantly: many Floyd products render **multiple** "Overall"
 * blocks on the same static page — one per selectable option/bundle
 * (mattress size, integrated-light add-on, chaise-left-vs-right, ottoman
 * attached, shelving preconfig, ...), gated client-side by Vue.js
 * (`v-scope`/`v-if`) logic that gets evaluated in the browser, not in the
 * raw HTML this adapter reads. Which block is "correct" therefore depends on
 * option state this adapter cannot see. When those blocks *disagree*
 * (confirmed on a bed, a bedside table, a shelving preconfig, and a
 * sectional — all genuinely size-varying by option) this adapter refuses to
 * guess and returns null, same as the current no-adapter behavior. It only
 * returns a result when every "Overall" block found on the page agrees, which
 * only happens for fixed-size products where the option choices (fabric
 * color, etc.) don't affect the frame dimensions.
 *
 * Verified against real, live product pages via `curl` with a mobile Safari
 * UA on 2026-08-05:
 *  - The Sofa 2.0 — floydhome.com/products/the-sofa-2-0 — single fixed size,
 *    24 fabric-color variants, all rendering the identical
 *    `86"W x 34"D x 32"H` overall line (verified across both "Dimensions"
 *    accordion blocks present, base and with-ottoman) — matches the
 *    independently reported spec for this product. This is the case this
 *    adapter extracts.
 *  - The Pop Bedside Table — floydhome.com/products/the-pop-bedside-table —
 *    two "Dimensions" blocks disagree on height (10"H "No Light" vs 14"H
 *    "Integrated Light" variant) — adapter correctly returns null.
 *  - The Bed Frame — floydhome.com/products/the-bed-frame — five "Dimensions"
 *    blocks, width and height both vary by mattress-size and
 *    storage-height option — adapter correctly returns null.
 *  - Three-Seater Sectional — floydhome.com/products/three-seater-sectionals
 *    — four blocks, width and depth both vary by chaise configuration —
 *    adapter correctly returns null.
 *  - Floyd Shelving System (preconfigs) —
 *    floydhome.com/products/the-shelving-system-preconfigs — many blocks
 *    (width × height preconfig matrix) — adapter correctly returns null.
 * All dimensions on every page checked were in inches (`&quot;`/`&rdquo;` are
 * literal inch marks; floydhome.com is US-only, no unit variants found).
 * Floyd's "W" (side-to-side) maps directly onto our `l`, "D" (front-to-back)
 * onto our `d` — no axis remapping needed.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractFloyd(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;
    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

// Matches the "Overall:" (or "Overall&nbsp;:" / no colon) label as it
// appears wrapped in a <strong> tag — deliberately excludes qualified
// variants like "Overall (with Ottoman attached):", which describe an
// add-on combination rather than the base item.
const OVERALL_HEADER_PATTERN = /<strong[^>]*>\s*Overall\s*(?:&nbsp;)*\s*:?\s*<\/strong>/gi;

// A single "<number><inch-mark><letter>" token, e.g. `86&quot;W`, `34&quot;D`,
// `70.5&rdquo;H` — order-independent, so it doesn't matter whether the page
// writes "W x D x H" or "H x W x D".
const DIMENSION_TOKEN_PATTERN = /(\d+(?:\.\d+)?)\s*(?:&quot;|&rdquo;|&Prime;|["”″])\s*([WDH])\b/gi;

// How far past each "Overall:" label to look for its W/D/H tokens. Generous
// enough for the longest real "Overall: 86"W x 34"D x 32"H" style line plus
// HTML markup noise, but far short of the thousands of characters that
// separate consecutive "Overall" blocks on multi-variant pages (so it can't
// accidentally pull a token from the next block).
const SEARCH_WINDOW = 200;

export function extractFromHtml(html: string): ExtractedProduct | null {
  const item = extractDimensions(html);
  if (!item) return null;

  return {
    name: extractName(html) ?? 'Item',
    retailer: 'Floyd',
    price: extractPrice(html),
    item,
  };
}

function extractDimensions(html: string): Item | null {
  const seen = new Set<string>();
  let result: Item | null = null;

  for (const header of html.matchAll(OVERALL_HEADER_PATTERN)) {
    const start = (header.index ?? 0) + header[0].length;
    const window = html.slice(start, start + SEARCH_WINDOW);

    const found: Partial<Record<'W' | 'D' | 'H', number>> = {};
    for (const token of window.matchAll(DIMENSION_TOKEN_PATTERN)) {
      const letter = token[2].toUpperCase() as 'W' | 'D' | 'H';
      if (!(letter in found)) found[letter] = parseFloat(token[1]);
    }
    if (found.W === undefined || found.D === undefined || found.H === undefined) continue;

    seen.add(`${found.W}x${found.D}x${found.H}`);
    result = { l: found.W, d: found.D, h: found.H };
  }

  // Only trust the result when every "Overall" block on the page agrees. See
  // the module JSDoc: disagreement means the item's real-world size depends
  // on an option/bundle choice this static fetch can't resolve, and a wrong
  // number here is worse than none for an app whose job is telling people
  // whether it physically fits.
  if (seen.size !== 1) return null;
  return result;
}

// Anchored on the field that immediately follows the top-level Product
// node's `"name"` in Floyd's JSON-LD — distinguishes it from the many nested
// `"name"` fields on each colour/fabric variant offer, without needing to
// JSON.parse the block (which fails — see module JSDoc).
const NAME_PATTERN = /"name":\s*"([^"]*)",\s*"url":/;

function extractName(html: string): string | undefined {
  const match = NAME_PATTERN.exec(html);
  return match ? decodeEntities(match[1]) : undefined;
}

// The first `"price"` field in the JSON-LD block is the top-level offer's
// price. Made-to-order items (e.g. The Sofa 2.0) report "0.0" here — a
// placeholder, not a real price — so a non-positive value is omitted rather
// than surfaced as "$0".
const PRICE_PATTERN = /"price"\s*:\s*"([\d.]+)"/;

function extractPrice(html: string): string | undefined {
  const match = PRICE_PATTERN.exec(html);
  if (!match) return undefined;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) && value > 0 ? `$${Math.round(value)}` : undefined;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .trim();
}
