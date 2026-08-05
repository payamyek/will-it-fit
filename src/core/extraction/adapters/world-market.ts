import type { Item } from '@/core/geometry';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * World Market (worldmarket.com — same retailer as "Cost Plus World Market")
 * is a Salesforce Commerce Cloud storefront whose product pages *do* ship a
 * valid, parseable schema.org JSON-LD block (`Product` for single-SKU items,
 * `ProductGroup` with a `hasVariant` array for colour-variant items) — but
 * that block never carries length/width/depth/height on any product checked,
 * only name/brand/offers/sku/image. So the generic path in
 * parse-product-page.ts finds a product node but comes up with no usable
 * numbers and returns null. This adapter re-fetches the page (name/price come
 * from the same JSON-LD block, which — unlike Floyd's — parses cleanly with
 * `JSON.parse`) and pulls dimensions from the plain-HTML "Dimensions"
 * accordion, e.g. `<li>Overall: 84.25"W x 36.75"D x 34.25"H, 115 lbs.</li>`.
 *
 * Two real complications, both confirmed across the products below:
 *
 * 1. **The W/D/L letters don't mean the same thing on every product.**
 *    Sofas and chairs report `W x D x H` (W = side-to-side). Tables report
 *    either `L x D x H` or `L x W x H` — and on tables, when `W` appears
 *    without `L`, it's redundant, but when `L` **and** `W` both appear, `W`
 *    means front-to-back depth, not width. So this adapter resolves axes by
 *    which *set* of letters is present, not by fixed position or a fixed
 *    letter→axis table:
 *      - `{W, D, H}` → `l=W, d=D, h=H` (sofas/chairs)
 *      - `{L, D, H}` → `l=L, d=D, h=H` (e.g. Lennon table)
 *      - `{L, W, H}` → `l=L, d=W, h=H` (e.g. Cailen, Russo tables)
 *    Any other combination (missing letters, e.g. round-table "Sq."/diameter
 *    products which report no W/D/L at all, or an unexpected combination
 *    with all three of L/W/D present) is refused rather than guessed at.
 *
 * 2. **Ranges.** Modular/sectional depth (`38.25"-79"D`, chaise position) and
 *    adjustable-height tables (`30"-36"H`) render a literal `"-` between two
 *    numbers in the same `Overall:` line. Any `Overall:` reading containing
 *    that pattern is dropped rather than silently taking one endpoint. Some
 *    two-size table pages (e.g. Jenn) additionally repeat `<n>-inch overall:`
 *    once per size option in the same "Dimensions" block; both are picked up
 *    by the (case-insensitive) "overall" match, and per Floyd's pattern this
 *    adapter only returns a result when every non-range `Overall:` reading on
 *    the page agrees — it returns null rather than guess between two
 *    genuinely different sizes.
 *
 * Verified against real, live product pages via `curl` with a mobile Safari
 * UA on 2026-08-05 (all 200s, no bot-detection interstitial seen across 9
 * requests spread over several minutes):
 *  - Grandon Faux Mohair Tufted Bench Seat Mid Century Sofa —
 *    worldmarket.com/p/grandon-faux-mohair-tufted-bench-seat-mid-century-sofa-130111.html
 *    — single `Overall: 84.25"W x 36.75"D x 34.25"H, 115 lbs.` line, matches
 *    independent web search results for the same live product exactly.
 *    `ProductGroup` JSON-LD (colour varies), price read from the first
 *    variant's offer ($1199.99).
 *  - Carson Chenille Curved Slope Arm Mid Century Sofa — .../carson-chenille-curved-slope-arm-mid-century-sofa-128055.html
 *    — `Overall: 72.5"W x 34"D x 33.25"H, 115 lbs.` — matches independent
 *    search results exactly.
 *  - Perry Straight Arm Upholstered Chair — .../perry-straight-arm-upholstered-chair-105512.html
 *    — `Overall: 28"W x 30"D x 35"H, 29 lbs.` — matches; page's JSON-LD
 *    `offers` has no `price` field (out of stock), confirming price is
 *    correctly omitted rather than surfaced as `$undefined`/`$0`.
 *  - Cailen Mocha Live Edge Wood and Resin Dining Table — .../cailen-mocha-live-edge-wood-and-resin-dining-table-589815.html
 *    — `Overall: 72"L x 36"W x 30.2"H, 159.84 lbs.` — the `{L, W, H}` table
 *    axis case.
 *  - Lennon Oval Wood Pedestal Dining Table — .../lennon-oval-graywash-wood-pedestal-dining-table-630081.html
 *    — `Overall: 80"L x 47.5"D x 30"H, 140 lbs.` — the `{L, D, H}` table axis
 *    case, confirming the two table formats really do differ per-product on
 *    this site and both need handling.
 *  - Russo Extra Long Oval Fluted Wood Dining Table — .../russo-extra-long-oval-fluted-wood-dining-table-105843.html
 *    — `Overall: 95.62"L x 41.75"W x 30.25"H, 205.03 lbs.` — second `{L, W,
 *    H}` confirmation, with a decimal length.
 *  - Camile Velvet Right Facing Sectional Sofa — .../camile-velvet-right-facing-sectional-sofa-114249.html
 *    — `Overall: 94.5"W x 38.25"-79"D x 35.5"H, 150 lbs.` (chaise-position
 *    range) — adapter correctly returns null.
 *  - Jenn Solid Acacia Wood Adjustable Height Dining Table — .../jenn-solid-acacia-wood-adjustable-height-dining-table-113783.html
 *    — two lines, `63.5-inch overall: 63.5"L x 36.5"W x 30"-36"H, 99 lbs.`
 *    and `84-inch overall: 84"L x 38"W x 30"-36"H, 127.75 lbs.` (two
 *    selectable sizes, both also height-adjustable) — adapter correctly
 *    returns null on both counts (range height, and the two sizes disagree
 *    on length even ignoring the range).
 * Round/diameter products (e.g. "James Round Wood Mid Century Dining Table",
 * reported elsewhere as `41.25" diameter x 29.25" height`) and square-footprint
 * chairs (e.g. "Isaiah ... 32.2"Sq. x 34.6"H") were not fetched directly, but
 * by construction report no W/D/L letter token pair this adapter recognises,
 * so they fall through to a null result rather than a wrong guess — a known,
 * acceptable gap rather than a silent miscalculation.
 * All dimensions on every page checked were already in inches (worldmarket.com
 * is US-only; the `"` in `Overall:` lines is a literal inch mark).
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractWorldMarket(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;
    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

export function extractFromHtml(html: string): ExtractedProduct | null {
  const item = extractDimensions(html);
  if (!item) return null;

  const { name, price } = extractNameAndPrice(html);

  return {
    name: name ?? 'Item',
    retailer: 'World Market',
    price,
    item,
  };
}

// --- Name + price: the JSON-LD block, which (unlike Floyd's) parses cleanly ---

const JSON_LD_PATTERN = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;

type JsonLdOffer = { price?: unknown };
type JsonLdProductLike = {
  '@type'?: unknown;
  name?: unknown;
  offers?: JsonLdOffer | JsonLdOffer[];
  hasVariant?: { offers?: JsonLdOffer }[];
};

function extractNameAndPrice(html: string): { name?: string; price?: string } {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    let block: JsonLdProductLike;
    try {
      block = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    if (block['@type'] !== 'Product' && block['@type'] !== 'ProductGroup') continue;
    if (typeof block.name !== 'string') continue;

    return { name: decodeEntities(block.name), price: extractPrice(block) };
  }
  return {};
}

function extractPrice(block: JsonLdProductLike): string | undefined {
  const offer = Array.isArray(block.offers) ? block.offers[0] : (block.offers ?? block.hasVariant?.[0]?.offers);
  const price = offer?.price;
  return typeof price === 'string' || typeof price === 'number' ? `$${price}` : undefined;
}

function decodeEntities(text: string): string {
  return text.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
}

// --- Dimensions: the plain-HTML "Dimensions" accordion ---

const DIMENSIONS_SECTION_MARKER = 'data-section-name="Dimensions"';

/** Scopes the search to the "Dimensions" accordion card, stopping at the next accordion (e.g. "Shipping & Returns") so "Shipping Dimensions" lines below it are never in scope. */
function extractDimensionsSection(html: string): string | null {
  const start = html.indexOf(DIMENSIONS_SECTION_MARKER);
  if (start === -1) return null;
  const nextSectionStart = html.indexOf('data-section-name="', start + DIMENSIONS_SECTION_MARKER.length);
  return html.slice(start, nextSectionStart === -1 ? html.length : nextSectionStart);
}

// Matches an "Overall:" (or "<n>-inch overall:") reading inside its <li>,
// case-insensitively — order-independent of which line, if several sizes are
// listed, happens to come first.
const OVERALL_LI_PATTERN = /<li>[^<]*?overall\s*:\s*([^<]*)<\/li>/gi;

// A literal `"` (or HTML-entity/typographic equivalent) directly followed by
// a `-` and a digit — the shape of a range like `38.25"-79"D` or `30"-36"H`.
// Checked before token parsing so a range's upper bound is never silently
// read as if it were the sole value.
const RANGE_MARKER_PATTERN = /(?:"|&quot;|&rdquo;|&Prime;|[”″])\s*-\s*\d/;

// A single "<number><inch-mark><letter>" token, e.g. `84.25"W`, `36.75"D`,
// `72"L` — order-independent, so it doesn't matter whether the page writes
// "W x D x H" or "L x W x H".
const DIMENSION_TOKEN_PATTERN = /(\d+(?:\.\d+)?)\s*(?:"|&quot;|&rdquo;|&Prime;|[”″])\s*([LWDH])\b/gi;

function extractDimensions(html: string): Item | null {
  const section = extractDimensionsSection(html);
  if (!section) return null;

  const seen = new Set<string>();
  let result: Item | null = null;

  for (const li of section.matchAll(OVERALL_LI_PATTERN)) {
    const content = li[1];
    if (RANGE_MARKER_PATTERN.test(content)) continue;

    const tokens: Partial<Record<'L' | 'W' | 'D' | 'H', number>> = {};
    for (const token of content.matchAll(DIMENSION_TOKEN_PATTERN)) {
      const letter = token[2].toUpperCase() as 'L' | 'W' | 'D' | 'H';
      if (!(letter in tokens)) tokens[letter] = parseFloat(token[1]);
    }

    const item = resolveAxes(tokens);
    if (!item) continue;

    seen.add(`${item.l}x${item.d}x${item.h}`);
    result = item;
  }

  // Only trust the result when every "Overall" reading on the page agrees —
  // same rationale as floyd.ts: disagreement (or a lone range with nothing
  // else to fall back on) means the real-world size depends on an
  // option/size choice this static fetch can't resolve.
  if (seen.size !== 1) return null;
  return result;
}

/**
 * Resolves which letter maps to which axis from the *set* of letters present
 * — see the module JSDoc point 1. `H` is always required; exactly one of the
 * three known {W,D}/{L,D}/{L,W} pairs must be present alongside it, or the
 * reading is refused rather than guessed at (covers round/diameter and
 * square-footprint products, which report neither pair).
 */
function resolveAxes(tokens: Partial<Record<'L' | 'W' | 'D' | 'H', number>>): Item | null {
  const { L, W, D, H } = tokens;
  if (H === undefined) return null;
  if (W !== undefined && D !== undefined && L === undefined) return { l: W, d: D, h: H };
  if (L !== undefined && D !== undefined && W === undefined) return { l: L, d: D, h: H };
  if (L !== undefined && W !== undefined && D === undefined) return { l: L, d: W, h: H };
  return null;
}
