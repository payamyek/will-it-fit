import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * IKEA's US product pages *do* ship a schema.org `Product` JSON-LD block in
 * the raw server-rendered HTML — the generic path in parse-product-page.ts
 * finds it. But `width` / `depth` / `height` are formatted as mixed-number
 * inch strings like `"89 3/4 \""`, and the generic extractor's numeric
 * parser (`parseFloat`) stops at the first space, silently truncating
 * `89 3/4 "` down to `89` — a precision loss of up to ~0.9 in per
 * dimension, which matters against this app's 2.0 in TIGHT threshold. This
 * adapter re-fetches the same page and re-parses the same JSON-LD block with
 * a fraction-aware parser instead.
 *
 * Verified against two real, live US product pages on 2026-08-04 via
 * `curl` with a mobile Safari UA (works with no UA at all too — IKEA does
 * not appear to gate the raw HTML on it):
 *   - KIVIK Sofa, Tibbleby beige/gray — ikea.com/us/en/p/kivik-sofa-tibbleby-beige-gray-s39440593/
 *     width "89 3/4 \"", depth "37 3/8 \"", height "32 5/8 \"" — matches
 *     IKEA's published spec of 228 x 95 x 83 cm.
 *   - NORDVIKEN Chair, black — ikea.com/us/en/p/nordviken-chair-black-40369109/
 *     width "17 3/8 \"", depth "21 1/4 \"", height "38 1/4 \""  — matches
 *     IKEA's published spec of 44 x 54 x 97 cm.
 * Both are already in inches (US locale) — no cm conversion is applied.
 * Non-US locale pages (e.g. ikea.com/gb/en/..., ikea.com/ca/fr/...) were
 * *not* verified: two attempts against guessed CA/GB product URLs 404'd
 * (IKEA uses different item numbers per market) and were not chased further
 * to stay respectful of request volume. `parseInches` below only recognises
 * the verified `<number>[ <num>/<den>] "` inch format and returns `null`
 * for anything else, so a metric-locale page falls through to returning
 * `null` (parseProductPage then falls back to the generic HTML path, which
 * itself returns null for the same reason) rather than silently
 * misinterpreting cm as inches.
 */
export async function extractIkea(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const html = await res.text();
    return extractFromIkeaHtml(html);
  } catch {
    return null;
  }
}

const JSON_LD_PATTERN = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function extractFromIkeaHtml(html: string): ExtractedProduct | null {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    let block: unknown;
    try {
      block = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    if (!block || typeof block !== 'object' || Array.isArray(block)) continue;
    const product = block as Record<string, unknown>;
    if (product['@type'] !== 'Product') continue;

    const l = parseInches(product.width);
    const d = parseInches(product.depth);
    const h = parseInches(product.height);
    if (l === null || d === null || h === null) continue;

    return {
      name: typeof product.name === 'string' ? product.name : 'Item',
      retailer: 'IKEA',
      price: extractPrice(product.offers),
      item: { l, d, h },
    };
  }
  return null;
}

/**
 * Parses IKEA's `<whole>[ <num>/<den>] "` inch strings, e.g. `89 3/4 "` ->
 * 89.75, `17 3/8 "` -> 17.375, or a bare `24 "` -> 24. Returns null for any
 * other format (e.g. a metric `"95 cm"` string from a non-US locale) rather
 * than guessing at a unit.
 */
function parseInches(field: unknown): number | null {
  if (typeof field !== 'string') return null;
  const match = field.trim().match(/^(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?\s*"$/);
  if (!match) return null;

  const whole = parseFloat(match[1]);
  let value = whole;
  if (match[2] && match[3]) {
    const denominator = parseInt(match[3], 10);
    if (denominator === 0) return null;
    value += parseInt(match[2], 10) / denominator;
  }
  return Math.round(value * 10) / 10;
}

function extractPrice(offersField: unknown): string | undefined {
  const offers = Array.isArray(offersField) ? offersField[0] : offersField;
  if (offers && typeof offers === 'object' && 'price' in offers) {
    const price = (offers as Record<string, unknown>).price;
    return typeof price === 'string' || typeof price === 'number' ? `$${price}` : undefined;
  }
  return undefined;
}
