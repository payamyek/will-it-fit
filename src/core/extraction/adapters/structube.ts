import type { ExtractedProduct } from '@/core/extraction/parse-product-page';

/**
 * Structube is a Magento PWA — the product page ships an empty HTML shell and
 * fills in via client-side JS, so a plain fetch (what the generic extractor
 * does) sees nothing. Its storefront calls Magento's GraphQL endpoint
 * directly, which is public and returns the same data. Verified against a
 * real product page (Nillie loveseat, structube.com) on 2026-08-04.
 *
 * Dimensions live under `custom_attributesV2` as `width`/`length`/`height`
 * in centimetres, per variant — Structube's "width" is our length (l) and
 * its "length" is our depth (d).
 */
export async function extractStructube(url: string): Promise<ExtractedProduct | null> {
  try {
    const parsed = new URL(url);
    const urlKey = parsed.pathname.split('/').filter(Boolean).pop();
    if (!urlKey) return null;
    const pid = parsed.searchParams.get('pid');

    const query = `{
      product(filter: { url_key: "${urlKey}" }) {
        name
        price_range { minimum_price { regular_price { value currency } } }
        ... on ConfigurableProduct {
          variants {
            product {
              id
              custom_attributesV2 { items { code ... on AttributeValue { value } } }
            }
          }
        }
      }
    }`;

    const res = await fetch(`https://${parsed.hostname}/graphql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) return null;

    return extractFromGraphQLResponse(await res.json(), pid);
  } catch {
    return null;
  }
}

export function extractFromGraphQLResponse(json: unknown, pid: string | null): ExtractedProduct | null {
  const product = (json as { data?: { product?: unknown } })?.data?.product as Record<string, unknown> | undefined;
  if (!product || typeof product.name !== 'string') return null;

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const variant =
    (pid && variants.find((v) => String((v as { product?: { id?: unknown } })?.product?.id) === pid)) ?? variants[0];
  const variantProduct = (variant as { product?: Record<string, unknown> } | undefined)?.product;
  const items = (variantProduct?.custom_attributesV2 as { items?: unknown[] } | undefined)?.items ?? [];

  const attrs: Record<string, string> = {};
  for (const entry of items) {
    const { code, value } = entry as { code?: unknown; value?: unknown };
    if (typeof code === 'string' && typeof value === 'string') attrs[code] = value;
  }

  const widthCm = parseFloat(attrs.width);
  const lengthCm = parseFloat(attrs.length);
  const heightCm = parseFloat(attrs.height);
  if (!Number.isFinite(widthCm) || !Number.isFinite(lengthCm) || !Number.isFinite(heightCm)) return null;

  const cmToIn = (cm: number) => Math.round((cm / 2.54) * 10) / 10;

  const price = (
    product.price_range as { minimum_price?: { regular_price?: { value?: unknown } } } | undefined
  )?.minimum_price?.regular_price;

  return {
    name: titleCase(product.name),
    retailer: 'Structube',
    price: typeof price?.value === 'number' ? `$${Math.round(price.value)}` : undefined,
    item: { l: cmToIn(widthCm), d: cmToIn(lengthCm), h: cmToIn(heightCm) },
  };
}

function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');
}
