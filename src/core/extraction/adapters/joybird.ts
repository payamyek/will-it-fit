import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Joybird (owned by La-Z-Boy) is a Next.js storefront. The raw HTML has no
 * schema.org JSON-LD `Product` block — the generic extractor finds nothing.
 * But the page *is* server-rendered: the full Apollo GraphQL SSR cache is
 * embedded directly in the HTML via
 * `(window[Symbol.for("ApolloSSRDataTransport")] ??= []).push({...})`
 * script tags, so no separate API call is needed — the same page fetch has
 * everything, it just isn't in the format the generic path looks for.
 *
 * That cache blob is huge (500KB+ on the page checked), keyed by
 * React-generated ids that are not stable across builds/requests, and
 * contains bare `undefined` tokens that make it invalid JSON — parsing the
 * whole thing is more fragile than it's worth. Instead this anchors on the
 * product's own `"__typename":"Product","id":...,"slug":"<url slug>","name":...`
 * marker (there is exactly one such marker per distinct product on a PDP,
 * repeated verbatim across the page's cached queries) and regex-matches the
 * `width`/`depth`/`height` attribute values and sale price in a bounded
 * window right after it.
 *
 * Dimensions live under `basicDetails.attributes` as `width`/`depth`/`height`
 * attribute codes (labelled e.g. "Width (In.)"), already in inches. Joybird's
 * "width" is the side-to-side measurement and its "depth" is front-to-back —
 * these map directly onto our l/d, no axis remapping needed (unlike
 * Structube, where width/length are swapped relative to our schema).
 *
 * Verified against a real, live product on 2026-08-04:
 * https://joybird.com/apartment-sofas/korver-apartment-sofa/ ("Korver
 * Apartment Sofa"). The embedded JSON reports width 62 / depth 35 / height 33
 * (inches) and final_price 1379 / original_price 1970, both of which match
 * the human-readable text rendered elsewhere on the same page (`62 in`,
 * `35 in`, `33 in`, `$1,379`, `$1,970`) — confirmed with `curl` using both a
 * mobile Safari UA and curl's default UA; the embedded data was identical
 * either way, so no special UA is required, though a realistic one is set
 * below anyway as a low-cost precaution.
 */

const SEARCH_WINDOW = 20000; // chars scanned after the product anchor; real gap to price was ~16.7k

export async function extractJoybird(url: string): Promise<ExtractedProduct | null> {
  try {
    const parsed = new URL(url);
    const slug = parsed.pathname.split('/').filter(Boolean).pop();
    if (!slug) return null;

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      },
    });
    if (!res.ok) return null;

    return extractFromHtml(await res.text(), slug);
  } catch {
    return null;
  }
}

export function extractFromHtml(html: string, slug: string): ExtractedProduct | null {
  const anchorPattern = new RegExp(
    `"__typename":"Product","id":\\d+,"sku":"[^"]*","slug":"${escapeRegExp(slug)}","name":"([^"]*)"`
  );
  const anchorMatch = anchorPattern.exec(html);
  if (!anchorMatch) return null;

  const name = anchorMatch[1];
  const scope = html.slice(anchorMatch.index, anchorMatch.index + SEARCH_WINDOW);

  const l = extractAttributeInches(scope, 'width');
  const d = extractAttributeInches(scope, 'depth');
  const h = extractAttributeInches(scope, 'height');
  if (l === null || d === null || h === null) return null;

  return {
    name,
    retailer: 'Joybird',
    price: extractPrice(scope),
    item: { l, d, h },
  };
}

/** Matches `{"__typename":"Attribute","code":"<code>","label":"...","name":"...","value":"<number>"}`. */
function extractAttributeInches(scope: string, code: string): number | null {
  const match = new RegExp(`"code":"${code}","label":"[^"]*","name":"[^"]*","value":"([^"]*)"`).exec(scope);
  if (!match) return null;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? value : null;
}

/** Matches the `meta.price.final_price` field of `ProductPriceMeta`. */
function extractPrice(scope: string): string | undefined {
  const match = /"final_price":(-?[\d.]+)/.exec(scope);
  if (!match) return undefined;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? `$${Math.round(value)}` : undefined;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
