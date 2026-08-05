import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Ethan Allen's product pages are server-rendered (Salesforce Commerce
 * Cloud / Demandware — `window.dw` globals are present in the raw HTML) but
 * carry no schema.org `Product` JSON-LD block anywhere on the page, so the
 * generic extractor in parse-product-page.ts finds nothing. The page *does*
 * use schema.org **microdata** (`itemprop="..."` attributes) rather than
 * JSON-LD for name/brand/offers, and — separately, outside any schema.org
 * scope — a plain `<div class="dimension">88&quot; w x 39&quot; d x
 * 36&quot; h</div>` that is the actual human-visible overall-dimensions
 * line rendered next to the product's QR code. This adapter re-fetches the
 * page and regexes both out directly; no API call or JSON blob is involved.
 *
 * Dimensions are always `<n>" w x <n>" d x <n>" h`, already in inches
 * (ethanallen.com is US-only; no locale/unit variants were found). Ethan
 * Allen's "w" is side-to-side and "d" is front-to-back, matching our l/d
 * directly — no axis remapping needed.
 *
 * Verified against three real, live product pages on 2026-08-04 via `curl`
 * with a mobile Safari UA (plain `curl` with no UA also returned 200 — no
 * sign of bot gating on this path):
 *   - Oxford Sofa 88", ethanallen.com/en_US/shop-furniture-living-room-sofas-fabric/oxford-sofa/oxfordsofa.html
 *     -> "88" w x 39" d x 36" h", $3280.00. Cross-checked against the page's
 *     own spec bullets: interior seating area for the 88" size is listed as
 *     "73"w x 21"d", seat back "15"h" + seat height "21"" = 36" overall
 *     height — matches the parsed 36 exactly.
 *   - Arcata Two-Seat Sofa 75", ethanallen.com/en_US/shop-furniture-living-room-sofas-fabric/arcata-two-seat-sofa/arcata2seat.html
 *     -> "75" w x 40" d x 36" h", $2840.00. Same cross-check: seat back
 *     "15"h" + seat height "21"" = 36", matches.
 *   - Andie Dining Table, ethanallen.com/en_US/shop-furniture-dining-room-tables/andie-dining-table/196003.html
 *     -> "81.25" w x 44" d x 30" h" (confirms decimal widths parse), $4160.00.
 *     Cross-checked: page states it "opens to 100.75" with a single 20"
 *     leaf" — 81.25 + 20 is in the right ballpark allowing for the skirt/
 *     mechanism, consistent with 81.25" being the genuine unextended width.
 * All three pages had exactly one `class="dimension"` div and one
 * `product-name product-name-non-mobile` h1, so the patterns below don't
 * need to disambiguate multiple matches.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractEthanAllen(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;
    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

const NAME_PATTERN = /<h1 class="product-name product-name-non-mobile" itemprop="name">([^<]*)<\/h1>/;
const DIMENSION_PATTERN = /<div class="dimension">\s*([\d.]+)&quot;\s*w\s*x\s*([\d.]+)&quot;\s*d\s*x\s*([\d.]+)&quot;\s*h/i;
const PRICE_PATTERN = /itemprop="price">([\d.]+)</;

export function extractFromHtml(html: string): ExtractedProduct | null {
  const nameMatch = NAME_PATTERN.exec(html);
  const dimMatch = DIMENSION_PATTERN.exec(html);
  if (!nameMatch || !dimMatch) return null;

  const l = parseFloat(dimMatch[1]);
  const d = parseFloat(dimMatch[2]);
  const h = parseFloat(dimMatch[3]);
  if (!Number.isFinite(l) || !Number.isFinite(d) || !Number.isFinite(h)) return null;

  const priceMatch = PRICE_PATTERN.exec(html);
  const price = priceMatch && Number.isFinite(parseFloat(priceMatch[1])) ? `$${Math.round(parseFloat(priceMatch[1]))}` : undefined;

  return {
    name: decodeEntities(nameMatch[1]),
    retailer: 'Ethan Allen',
    price,
    item: { l, d, h },
  };
}

/** The only entities observed in practice on product names are `&quot;` (inch marks) and `&amp;`/`&#39;` in a handful of titles. */
function decodeEntities(text: string): string {
  return text.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").trim();
}
