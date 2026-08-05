import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Design Within Reach (dwr.com, owned by MillerKnoll — confirmed present in
 * the page's own markup) is a Salesforce Commerce Cloud storefront
 * (`window.dw` globals in the raw HTML, same platform family as Ethan
 * Allen). Its product pages carry no schema.org `Product` JSON-LD or
 * microdata anywhere — the generic extractor in parse-product-page.ts finds
 * zero `@type: Product` nodes and comes up empty. Dimensions instead live in
 * a plain, human-visible "General Dimensions" summary line in the buy-box
 * sidebar: `<ul class="unstyled summary-pdp-dimensions-list"><li>32&quot; H
 * 70&quot; W 39&quot; D</li></ul>`. That `summary-pdp-dimensions-list`
 * class is unique on the page (exactly one match on every product checked),
 * so no anchoring on a product id/slug is needed the way Joybird requires.
 *
 * Fraction handling is the sharp edge here: DWR renders half/quarter
 * fractions as HTML named entities (`&frac12;`, `&frac14;`, `&frac34;`) on
 * some products but literal Unicode vulgar-fraction characters (`⅛ ⅜ ⅝ ⅞`)
 * on others — sometimes *both forms in the same dimensions string* (e.g.
 * Float Sectional: `27⅝&quot; H 133&frac12;&quot; W 133&frac12;&quot; D`).
 * This adapter's fraction map covers both encodings for the values actually
 * observed (halves, quarters, eighths) plus thirds/fifths/sixths for safety
 * since HTML5 defines named entities for all of them.
 *
 * DWR's H/W/D map directly onto our h/l/d — "W" is side-to-side (our `l`),
 * "D" is front-to-back (our `d`), "H" is our `h`. No axis remapping needed.
 * Round tables add a redundant fourth `NN&quot; DIA` token after H/W/D (e.g.
 * Earth Round Dining Table: `29⅝&quot; H 59⅛&quot; W 59⅛&quot; D 59⅛&quot;
 * DIA`) — harmless, since W and D are already both populated with the
 * diameter and the dimension-token regex requires a `\b` word boundary
 * after the axis letter, so the "D" inside "DIA" (immediately followed by
 * "I", another word character) never matches on its own.
 *
 * Values are already in inches (DWR is US-only; no locale/unit variants
 * found). The generic path is not usable at all here (zero Product nodes),
 * so there's no "verify the generic path" outcome to report — this is a
 * from-scratch adapter.
 *
 * Verified against six real, live product pages via `curl` with a mobile
 * Safari UA on 2026-08-05 (all 200s, no CAPTCHA/interstitial/WAF, no
 * degradation across the run):
 *  - Reid Modular Sofa — dwr.com/living-sofas/reid-modular-sofa/2195.html —
 *    `32&quot; H 70&quot; W 39&quot; D`, price meta `content="6295.00"`,
 *    also visible on-page as `$6,295.00` — matches exactly.
 *  - Theatre Sofa — dwr.com/living-sofas/theatre-sofa/312165.html —
 *    `30&frac12;&quot; H 80&frac14;&quot; W 30&quot; D` (confirms named
 *    fraction entities), $6,795.00.
 *  - Fat Sofa — dwr.com/living-sofas/fat-sofa-/2594196.html —
 *    `28&quot; H 133⅞&quot; W 43&quot; D` (confirms literal Unicode
 *    fraction glyphs), $10,800.00.
 *  - Float Sectional — dwr.com/living-sectionals/float-sectional/2552613.html
 *    — `27⅝&quot; H 133&frac12;&quot; W 133&frac12;&quot; D` (confirms
 *    entity and Unicode fraction forms mixed in one string), $11,621.25.
 *  - Post Dining Table — dwr.com/kitchen-dining-tables/post-dining-table/2564935.html
 *    — `28&frac34;&quot; H 88⅝&quot; W 39⅜&quot; D`, $7,720.00.
 *  - Earth Round Dining Table — dwr.com/kitchen-dining-tables/earth-table-2.0/2583785.html
 *    — `29⅝&quot; H 59⅛&quot; W 59⅛&quot; D 59⅛&quot; DIA` (confirms the
 *    round-table trailing DIA token is ignored correctly), $3,795.00.
 * All six numbers match the human-visible "General Dimensions" text on
 * their respective live pages exactly, and independently match what web
 * search reported for the same live products.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractDwr(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;
    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

const NAME_PATTERN = /<h1 class="h3 product-name">\s*([^<]+?)\s*<\/h1>/;
const DIMENSIONS_LIST_PATTERN = /summary-pdp-dimensions-list">\s*<li>\s*([\s\S]*?)\s*<\/li>/;
const PRICE_PATTERN = /itemprop="price" content="([\d.]+)"/;

export function extractFromHtml(html: string): ExtractedProduct | null {
  const nameMatch = NAME_PATTERN.exec(html);
  const dimsMatch = DIMENSIONS_LIST_PATTERN.exec(html);
  if (!nameMatch || !dimsMatch) return null;

  const dims = parseDimensionsList(dimsMatch[1]);
  if (!dims) return null;

  const priceMatch = PRICE_PATTERN.exec(html);
  const price =
    priceMatch && Number.isFinite(parseFloat(priceMatch[1])) ? `$${Math.round(parseFloat(priceMatch[1]))}` : undefined;

  return {
    name: nameMatch[1].trim(),
    retailer: 'Design Within Reach',
    price,
    item: { l: dims.w, d: dims.d, h: dims.h },
  };
}

/**
 * DWR mixes two encodings for fraction glyphs within the same dimensions
 * string: HTML named entities (`&frac12;`) and literal Unicode
 * vulgar-fraction characters (`½`). Both are mapped to the same numeric
 * values; halves/quarters/eighths are what's been observed in practice,
 * thirds/fifths/sixths included defensively since HTML5 defines named
 * entities for them too.
 */
const FRACTION_VALUES: Record<string, number> = {
  '&frac12;': 0.5,
  '&frac14;': 0.25,
  '&frac34;': 0.75,
  '&frac13;': 1 / 3,
  '&frac23;': 2 / 3,
  '&frac15;': 0.2,
  '&frac25;': 0.4,
  '&frac35;': 0.6,
  '&frac45;': 0.8,
  '&frac16;': 1 / 6,
  '&frac56;': 5 / 6,
  '&frac18;': 0.125,
  '&frac38;': 0.375,
  '&frac58;': 0.625,
  '&frac78;': 0.875,
  '½': 0.5,
  '¼': 0.25,
  '¾': 0.75,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 1 / 6,
  '⅚': 5 / 6,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

/** Matches `<whole><fraction?>&quot; <H|W|D>` tokens, e.g. `70&quot; W`, `30&frac12;&quot; H`, `133⅞&quot; W`. */
const DIMENSION_TOKEN_PATTERN =
  /(\d+(?:\.\d+)?)(&frac\d{2};|[¼½¾⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])?&quot;\s*(H|W|D)\b/g;

function parseDimensionsList(text: string): { h: number; w: number; d: number } | null {
  const found: Partial<Record<'H' | 'W' | 'D', number>> = {};

  for (const match of text.matchAll(DIMENSION_TOKEN_PATTERN)) {
    const whole = parseFloat(match[1]);
    const fraction = match[2] ? (FRACTION_VALUES[match[2]] ?? 0) : 0;
    const axis = match[3] as 'H' | 'W' | 'D';
    if (!Number.isFinite(whole)) continue;
    if (found[axis] === undefined) found[axis] = whole + fraction;
  }

  if (found.H === undefined || found.W === undefined || found.D === undefined) return null;
  return { h: found.H, w: found.W, d: found.D };
}
