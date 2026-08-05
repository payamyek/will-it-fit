import type { Item } from '@/core/geometry';
import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Rooms To Go product pages *do* ship a valid schema.org `Product` JSON-LD
 * block in the raw server-rendered HTML — the generic path in
 * parse-product-page.ts finds the node. But the generic extractor's
 * `extractDimensions` only reads direct `length`/`width`/`depth`/`height`
 * fields, and Rooms To Go's Product node has none of those. Its dimensions
 * are folded into one free-text `additionalProperty` entry named
 * "Dimensions", e.g. `"87\"w x 38\"d x 37\"h"` — so the generic path finds
 * the Product node but comes up with no usable numbers and silently returns
 * null. This adapter re-fetches the same page and parses that string
 * instead.
 *
 * Rooms To Go's "w" (side-to-side) maps directly onto our `l`, "d"
 * (front-to-back) onto our `d`, "h" onto our `h` — no axis remapping needed.
 * Values are already in inches: the `"` in the string is a literal inch
 * mark, not decorative punctuation.
 *
 * Verified against three real, live product pages via `curl` with a mobile
 * Safari UA on 2026-08-04 (page fetch succeeded with no bot-detection
 * interstitial):
 *  - Salgado Beige Chenille Fabric Sofa —
 *    roomstogo.com/furniture/product/salgado-beige-sofa/10104468 —
 *    `additionalProperty` Dimensions value `"87\"w x 38\"d x 37\"h"`.
 *    Cross-checked against the *same page's* separate embedded Next.js RSC
 *    flight payload, which independently carries
 *    `"itemizedDimensions":[{"height":"37.00","width":"87.00","depth":"38.00"}]`
 *    and `"overall":"87.00\"w x 38.00\"d x 37.00\"h"` — agrees to the inch.
 *  - Riley Beige Chenille Fabric Sofa —
 *    roomstogo.com/furniture/product/riley-beige-sofa/10125169 —
 *    `"89\"w x 37.75\"d x 38\"h"` (confirms decimal handling).
 *  - Kendall Natural Light Wood 48" Dining Table —
 *    roomstogo.com/furniture/product/kendall-natural-48--round-dining-table/4222028P
 *    — `"47.25\"w x 47.25\"d x 31\"h"`.
 * All three numbers match what independent web search snippets reported for
 * the same live products, and the format (`<num>"w x <num>"d x <num>"h`,
 * optionally with a decimal, always with a literal space around `x`) held
 * identically across a sofa and a table.
 */
export async function extractRoomsToGo(url: string): Promise<ExtractedProduct | null> {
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

const JSON_LD_PATTERN = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function extractFromHtml(html: string): ExtractedProduct | null {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    let block: unknown;
    try {
      block = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    const product = findProductNode(block);
    if (!product) continue;

    const item = extractDimensions(product);
    if (!item) continue;

    return {
      name: typeof product.name === 'string' ? product.name : 'Item',
      retailer: 'Rooms To Go',
      price: extractPrice(product.offers),
      item,
    };
  }
  return null;
}

/** Rooms To Go nests the Product node inside a top-level `@graph` array alongside BreadcrumbList/FAQPage nodes. */
function findProductNode(root: unknown): Record<string, unknown> | null {
  if (!root || typeof root !== 'object') return null;
  const graph = (root as Record<string, unknown>)['@graph'];
  const candidates: unknown[] = Array.isArray(graph) ? graph : [root];

  for (const node of candidates) {
    if (!node || typeof node !== 'object') continue;
    const obj = node as Record<string, unknown>;
    if (obj['@type'] === 'Product') return obj;
  }
  return null;
}

const DIMENSIONS_PATTERN = /^(\d+(?:\.\d+)?)"w x (\d+(?:\.\d+)?)"d x (\d+(?:\.\d+)?)"h$/;

/** Finds the "Dimensions" entry in `additionalProperty` and parses its `NN"w x NN"d x NN"h` value. */
function extractDimensions(product: Record<string, unknown>): Item | null {
  const properties = Array.isArray(product.additionalProperty) ? product.additionalProperty : [];

  for (const prop of properties) {
    if (!prop || typeof prop !== 'object') continue;
    const { name, value } = prop as Record<string, unknown>;
    if (name !== 'Dimensions' || typeof value !== 'string') continue;

    const dimMatch = DIMENSIONS_PATTERN.exec(value.trim());
    if (!dimMatch) continue;

    const l = parseFloat(dimMatch[1]);
    const d = parseFloat(dimMatch[2]);
    const h = parseFloat(dimMatch[3]);
    if (!Number.isFinite(l) || !Number.isFinite(d) || !Number.isFinite(h)) continue;

    return { l, d, h };
  }
  return null;
}

function extractPrice(offersField: unknown): string | undefined {
  const offers = offersField;
  if (offers && typeof offers === 'object' && 'price' in offers) {
    const price = (offers as Record<string, unknown>).price;
    return typeof price === 'string' || typeof price === 'number' ? `$${price}` : undefined;
  }
  return undefined;
}
