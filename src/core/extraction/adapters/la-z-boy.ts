import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * La-Z-Boy owns Joybird, but la-z-boy.com itself is *not* the same Next.js /
 * Apollo storefront as joybird.com (see adapters/joybird.ts) — it's a legacy
 * server-rendered JSP storefront (URLs end in nothing special, but internal
 * asset paths like `/sitewide/jsConstants.jsp` and cookie-style
 * `;jsessionid=...` segments in category URLs give it away), fronted by the
 * Yottaa edge/RUM script. There is no `__NEXT_DATA__`, no Apollo SSR cache,
 * and — checked directly — **no `<script type="application/ld+json">` block
 * at all**, so the generic schema.org JSON-LD path in parse-product-page.ts
 * finds nothing.
 *
 * The page does carry a schema.org `Product` block, but as old-style
 * *microdata* (`itemscope itemtype="http://schema.org/Product"` with
 * `itemprop="name"` / `itemprop="price"` attributes on ordinary HTML
 * elements), which the generic JSON-LD-only extractor doesn't read either.
 * Name and price are pulled from that microdata directly.
 *
 * Dimensions aren't in the microdata at all — they only appear further down
 * the page as a plain, already-rendered spec `<dl>` with explicit `<dt>`
 * labels: `Body Width` / `Body Depth` / `Body Height` (a sibling
 * `Overall Dimensions (in.)` entry gives the same three numbers as a single
 * "36W x 37.5D x 40.5H" string — used here only as a cross-check while
 * verifying, not parsed). Values are plain numbers with an ` in.` suffix,
 * already in inches. Unlike Joybird's page (which embeds many products'
 * data and needs an anchor to pick the right one), a La-Z-Boy PDP only ever
 * renders one product's spec `<dl>`, so no anchor/slug matching is needed —
 * first match wins.
 *
 * La-Z-Boy's "Body Width" is the side-to-side measurement and "Body Depth"
 * is front-to-back, mapping directly onto our l/d — no axis remapping
 * needed. "Fully Extended" (reclined depth) is deliberately *not* used; our
 * `d` is the resting/closed footprint, matching what has to pass through a
 * doorway.
 *
 * Verified against two real, live product pages via `curl` with a mobile
 * Safari UA on 2026-08-04 (both returned HTTP 200 with full server-rendered
 * HTML, no bot-detection interstitial):
 *   - Reed Rocking Recliner —
 *     la-z-boy.com/p/living-room/recliners/rocking-recliners/reed-rocking-recliner/R-010704
 *     Body Width 36 in. / Body Depth 37.5 in. / Body Height 40.5 in.,
 *     price meta 1099.0 — matches the page's own "36W x 37.5D x 40.5H"
 *     overall-dimensions string and displayed "$1,099" sale price.
 *   - Kennedy Sofa —
 *     la-z-boy.com/p/living-room-sofas-stationary-sofas/kennedy-sofa/_/R-610593
 *     Body Width 77 in. / Body Depth 38 in. / Body Height 39 in., price
 *     meta 2299.0 — matches "77W x 38D x 39H" and displayed price.
 */

export async function extractLaZBoy(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
      },
    });
    if (!res.ok) return null;

    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

export function extractFromHtml(html: string): ExtractedProduct | null {
  const name = extractName(html);
  if (!name) return null;

  const l = extractDimensionInches(html, 'Body Width');
  const d = extractDimensionInches(html, 'Body Depth');
  const h = extractDimensionInches(html, 'Body Height');
  if (l === null || d === null || h === null) return null;

  return {
    name,
    retailer: 'La-Z-Boy',
    price: extractPrice(html),
    item: { l, d, h },
  };
}

/** Matches `<h1 class="product-name" itemprop="name" content="...">` from the schema.org Product microdata. */
function extractName(html: string): string | null {
  const match = /<h1[^>]*itemprop="name"[^>]*content="([^"]*)"/.exec(html);
  return match ? match[1] : null;
}

/** Matches `<meta itemprop="price" content="...">` from the schema.org Offer microdata. */
function extractPrice(html: string): string | undefined {
  const match = /<meta itemprop="price" content="([^"]*)"/.exec(html);
  if (!match) return undefined;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? `$${Math.round(value)}` : undefined;
}

/** Matches `<dt title="<label>"><label></dt> <dd title="<number> in.">...` in the rendered spec list. */
function extractDimensionInches(html: string, label: string): number | null {
  const pattern = new RegExp(`<dt title="${escapeRegExp(label)}">${escapeRegExp(label)}</dt>\\s*<dd title="([^"]*)"`);
  const match = pattern.exec(html);
  if (!match) return null;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? value : null;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
