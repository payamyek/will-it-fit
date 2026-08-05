import type { Item } from '@/core/geometry';
import { findRetailer } from '@/core/extraction/retailers';

export type ExtractedProduct = {
  name: string;
  retailer?: string;
  price?: string;
  item: Item;
};

/**
 * Client-side, best-effort product-page extraction — no backend. React
 * Native's `fetch` isn't subject to browser CORS, so we can fetch the pasted
 * URL directly and look for structured data (JSON-LD `Product` schema)
 * embedded in the HTML. This is explicitly best-effort: real per-retailer
 * scraping is fragile and carries ToS exposure (PRD Risk 5), so the default
 * path targets the general structured-data pattern rather than hardcoded
 * per-site rules. `retailers.ts` is the extension point for retailers whose
 * pages need more than that — see RetailerAdapter there. Returns null on any
 * failure — callers fall back to sample items or manual entry.
 */
export async function parseProductPage(url: string): Promise<ExtractedProduct | null> {
  const retailer = findRetailer(url);

  if (retailer?.extract) {
    const result = await retailer.extract(url);
    if (result) return result;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const html = await res.text();
    const result = extractFromHtml(html);
    if (!result) return null;
    return result.retailer ? result : { ...result, retailer: retailer?.name };
  } catch {
    return null;
  }
}

const JSON_LD_PATTERN = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function extractFromHtml(html: string): ExtractedProduct | null {
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    const block = safeJsonParse(match[1]);
    if (!block) continue;
    const product = findProductNode(block);
    if (!product) continue;
    const item = extractDimensions(product);
    if (!item) continue;

    return {
      name: typeof product.name === 'string' ? product.name : 'Item',
      retailer: extractRetailer(product),
      price: extractPrice(product),
      item,
    };
  }
  return null;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text.trim());
  } catch {
    return null;
  }
}

function isProductType(node: Record<string, unknown>): boolean {
  const type = node['@type'];
  if (typeof type === 'string') return type.toLowerCase() === 'product';
  if (Array.isArray(type)) return type.some((t) => typeof t === 'string' && t.toLowerCase() === 'product');
  return false;
}

function findProductNode(root: unknown): Record<string, unknown> | null {
  const candidates: unknown[] = Array.isArray(root) ? root : [root];

  for (const node of candidates) {
    if (!node || typeof node !== 'object') continue;
    const obj = node as Record<string, unknown>;
    if (isProductType(obj)) return obj;
    if (Array.isArray(obj['@graph'])) {
      const found = findProductNode(obj['@graph']);
      if (found) return found;
    }
  }
  return null;
}

/** Extracts a plain numeric value from either a bare number/string or a schema.org QuantitativeValue. */
function numericValue(field: unknown): number | null {
  if (typeof field === 'number' && Number.isFinite(field)) return field;
  if (typeof field === 'string') {
    const parsed = parseFloat(field);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (field && typeof field === 'object' && 'value' in field) {
    return numericValue((field as Record<string, unknown>).value);
  }
  return null;
}

function extractDimensions(product: Record<string, unknown>): Item | null {
  // Best-effort mapping onto our l/d/h: schema.org has no universal
  // length/depth/height convention, so `width` is treated as a fallback for
  // `length` when the more explicit field is absent.
  const l = numericValue(product.length) ?? numericValue(product.width);
  const d = numericValue(product.depth);
  const h = numericValue(product.height);

  if (l === null || d === null || h === null) return null;
  return { l, d, h };
}

function extractRetailer(product: Record<string, unknown>): string | undefined {
  const brand = product.brand;
  if (typeof brand === 'string') return brand;
  if (brand && typeof brand === 'object' && 'name' in brand && typeof (brand as Record<string, unknown>).name === 'string') {
    return (brand as Record<string, unknown>).name as string;
  }
  return undefined;
}

function extractPrice(product: Record<string, unknown>): string | undefined {
  const offers = Array.isArray(product.offers) ? product.offers[0] : product.offers;
  if (offers && typeof offers === 'object' && 'price' in offers) {
    const price = (offers as Record<string, unknown>).price;
    return typeof price === 'string' || typeof price === 'number' ? `$${price}` : undefined;
  }
  return undefined;
}
