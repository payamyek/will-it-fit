import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Burrow is a Shopify Hydrogen (Remix) storefront (`powered-by: Shopify,
 * Oxygen, Hydrogen` on every response). Its product pages *do* ship
 * schema.org JSON-LD, but only a `ProductGroup` node (one per product,
 * nested `hasVariant: Product[]` for each colour/leg/arm combination) — the
 * generic path in parse-product-page.ts requires a top-level (or `@graph`)
 * node whose own `@type` is `Product`, and doesn't look inside
 * `hasVariant`, so it never finds one. Even if it did: neither the
 * `ProductGroup` node nor any individual variant `Product` in `hasVariant`
 * carries `length`/`width`/`depth`/`height` fields at all — Burrow's
 * JSON-LD has no dimension data whatsoever, by design or omission. So this
 * isn't a parsing-bug case like ikea.ts, it's a "the data just isn't there"
 * case like joybird.ts and rooms-to-go.ts.
 *
 * The dimensions instead live in a small, semantically-labelled HTML table
 * that Shopify Hydrogen server-renders directly into the page for whichever
 * variant is selected by default: a
 * `<div id="dimensions-container-<variantId>">...<table>...` block with rows
 * like `Seat Height` / `Leg Height` / `Seat Depth` / `Arm Height` and one row
 * literally named `General Dimensions`, whose value is a free-text string
 * like `85“ L x 35“ D x 33“ H`. (There's also a much larger, minified Remix
 * loader-data blob elsewhere on the page carrying the same numbers
 * per-variant in an escaped JSON string — but the rendered table is simpler,
 * is the actual human-visible content, and doesn't require picking apart
 * Remix's turbo-stream reference format.) Only one `dimensions-container`
 * div is present per page load — for the default/pre-selected variant — so
 * there's no ambiguity to resolve.
 *
 * Note the inch mark in that table is the Unicode curly quote U+201C ("LEFT
 * DOUBLE QUOTATION MARK", `“`), not a straight `"` (U+0022) — apparently a
 * smart-quote artifact from however the metafield was typed into Shopify
 * admin, consistent across every product/variant checked. `L` maps directly
 * onto our `l` (side-to-side), `D` onto `d` (front-to-back), `H` onto `h` —
 * no axis remapping needed. Values are already in inches; Burrow is a
 * US-only DTC brand and no cm variant was found.
 *
 * For name/price, the JSON-LD `ProductGroup.name` is the clean product name
 * (e.g. "Nomad Sofa") and is reused as-is. Price comes from the `hasVariant`
 * entry whose `offers.url` contains the same `variant=<id>` as the rendered
 * `dimensions-container` — on both pages checked this was reliably
 * `hasVariant[0]`, but matching by id explicitly rather than assuming index
 * order is more robust against Shopify reordering variants. The page also
 * renders a plain `$1,949`-style price string next to the "Dimensions"
 * button, but it sits behind CSS-module hashed class names (e.g.
 * `_1nqpz4t0`) that are far more likely to rotate across Hydrogen builds
 * than the JSON-LD shape is, so that's deliberately avoided.
 *
 * Verified against two real, live product pages via `curl` with a mobile
 * Safari UA on 2026-08-05:
 *  - Nomad Sofa — burrow.com/products/nomad-plus-sofa — General Dimensions
 *    `85“ L x 35“ D x 33“ H`, price $1,949 (`hasVariant[0].offers.price`
 *    `"1949.0"`, matching the on-page `$1,949`). Cross-checked against
 *    Dimensions.com's independently published spec for the Burrow Nomad
 *    Sofa: 85"W x 35"D x 33"H — exact match on all three numbers.
 *  - Nomad Armchair — burrow.com/products/nomad-plus-armchair — General
 *    Dimensions `34“ L x 35“ D x 33“ H`, price $859. Cross-checked against
 *    third-party listings (Amazon/AptDeco) for the Nomad armchair, which
 *    report widths of 34" consistently (their depth/height figures vary
 *    35-36"/33-35" across arm-style and generation, consistent with normal
 *    variant/listing drift rather than an extraction error) — the
 *    unambiguous width figure matches exactly.
 * Both fetches succeeded on the first attempt with no bot-detection
 * interstitial; no retries were needed.
 */

const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export async function extractBurrow(url: string): Promise<ExtractedProduct | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) return null;
    return extractFromHtml(await res.text());
  } catch {
    return null;
  }
}

const DIMENSIONS_CONTAINER_PATTERN = /id="dimensions-container-(\d+)"[\s\S]*?<\/table>/;
const GENERAL_DIMENSIONS_PATTERN =
  /General Dimensions<\/td><td[^>]*>([\d.]+)“ L x ([\d.]+)“ D x ([\d.]+)“ H<\/td>/;
const JSON_LD_PATTERN = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;

export function extractFromHtml(html: string): ExtractedProduct | null {
  const containerMatch = DIMENSIONS_CONTAINER_PATTERN.exec(html);
  if (!containerMatch) return null;

  const dimMatch = GENERAL_DIMENSIONS_PATTERN.exec(containerMatch[0]);
  if (!dimMatch) return null;

  const l = parseFloat(dimMatch[1]);
  const d = parseFloat(dimMatch[2]);
  const h = parseFloat(dimMatch[3]);
  if (!Number.isFinite(l) || !Number.isFinite(d) || !Number.isFinite(h)) return null;

  const variantId = containerMatch[1];
  const { name, price } = extractNameAndPrice(html, variantId);

  return {
    name,
    retailer: 'Burrow',
    price,
    item: { l, d, h },
  };
}

/** Reads the `ProductGroup` JSON-LD node for the product name and the price of the variant matching `variantId`. */
function extractNameAndPrice(html: string, variantId: string): { name: string; price?: string } {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    let block: unknown;
    try {
      block = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    if (!block || typeof block !== 'object' || Array.isArray(block)) continue;
    const productGroup = block as Record<string, unknown>;
    if (productGroup['@type'] !== 'ProductGroup') continue;

    const name = typeof productGroup.name === 'string' ? productGroup.name : 'Item';
    const variants = Array.isArray(productGroup.hasVariant) ? productGroup.hasVariant : [];
    const variant = variants.find((v) => variantMatches(v, variantId)) ?? variants[0];
    return { name, price: extractPrice(variant) };
  }
  return { name: 'Item' };
}

function variantMatches(variant: unknown, variantId: string): boolean {
  const url = (variant as { offers?: { url?: unknown } } | undefined)?.offers?.url;
  return typeof url === 'string' && url.includes(`variant=${variantId}`);
}

function extractPrice(variant: unknown): string | undefined {
  const price = (variant as { offers?: { price?: unknown } } | undefined)?.offers?.price;
  const value = typeof price === 'string' ? parseFloat(price) : typeof price === 'number' ? price : NaN;
  return Number.isFinite(value) ? `$${Math.round(value)}` : undefined;
}
