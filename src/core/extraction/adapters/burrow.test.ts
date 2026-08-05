import { extractFromHtml } from './burrow';

// Trimmed from a real page fetch of burrow.com/products/nomad-plus-sofa
// (2026-08-05). Keeps the real `id="dimensions-container-<variantId>"`
// wrapper, the real `<table>` markup and exact substrings around the
// "General Dimensions" row (including the literal U+201C curly-quote inch
// marks Burrow uses), and the real JSON-LD `ProductGroup` block trimmed down
// to two of its thirteen real `hasVariant` entries. Other table rows (Seat
// Height, Leg Height, Seat Depth, Arm Height) are dropped — the adapter
// doesn't read them — as is the large unrelated product-image `<div>` that
// precedes the dimensions text/table in the real markup.
function nomadSofaHtml() {
  return `
    <div id="dimensions-container-52087595696430" class="_1kdar2g0">
      <div class="_1kdar2g3">
        <div class="_1kdar2g5 _1eel6vq54">Product Dimensions</div>
        <table class="_1kdar2g6 _1eel6vq5a"><tbody>
          <tr><td class="_1kdar2g7 _1kdar2g8 _1eel6vq5d">Seat Height</td><td class="_1kdar2g7 _1kdar2g9">17“</td></tr>
          <tr><td class="_1kdar2g7 _1kdar2g8 _1eel6vq5d">General Dimensions</td><td class="_1kdar2g7 _1kdar2g9">85“ L x 35“ D x 33“ H</td></tr>
        </tbody></table>
      </div>
    </div>
    <script type="application/ld+json">{"@context": "https://schema.org", "@type": "ProductGroup", "name": "Nomad Sofa", "hasVariant": [{"@type": "Product", "name": "Nomad Sofa - Sienna - Performance Brushed Chenille / Walnut - Wood / Block", "sku": "NSFPL-3-SN-MD-DW", "offers": {"@type": "Offer", "priceCurrency": "USD", "price": "1949.0", "availability": "https://schema.org/InStock", "url": "https://burrow.com/products/nomad-plus-sofa?variant=52087595696430"}}, {"@type": "Product", "name": "Nomad Sofa - Cloud - Performance Lino / Walnut - Wood / Block", "sku": "NSFPL-3-CD-MD-DW", "offers": {"@type": "Offer", "priceCurrency": "USD", "price": "1949.0", "availability": "https://schema.org/InStock", "url": "https://burrow.com/products/nomad-plus-sofa?variant=52087595303214"}}]}</script>
  `;
}

// Trimmed from a real page fetch of burrow.com/products/nomad-plus-armchair
// (2026-08-05), same trimming approach as above. A second, independent real
// product confirms the pattern (and a decimal-free, single hasVariant array)
// generalizes beyond the sofa fixture.
function nomadArmchairHtml() {
  return `
    <div id="dimensions-container-52087549034798" class="_1kdar2g0">
      <div class="_1kdar2g3">
        <div class="_1kdar2g5 _1eel6vq54">Product Dimensions</div>
        <table class="_1kdar2g6 _1eel6vq5a"><tbody>
          <tr><td class="_1kdar2g7 _1kdar2g8 _1eel6vq5d">Seat Depth</td><td class="_1kdar2g7 _1kdar2g9">22“</td></tr>
          <tr><td class="_1kdar2g7 _1kdar2g8 _1eel6vq5d">General Dimensions</td><td class="_1kdar2g7 _1kdar2g9">34“ L x 35“ D x 33“ H</td></tr>
        </tbody></table>
      </div>
    </div>
    <script type="application/ld+json">{"@context": "https://schema.org", "@type": "ProductGroup", "name": "Nomad Armchair", "hasVariant": [{"@type": "Product", "name": "Nomad Armchair - Sienna - Performance Brushed Chenille / Walnut - Wood / Block", "sku": "NSFPL-1-SN-MD-DW", "offers": {"@type": "Offer", "priceCurrency": "USD", "price": "859.0", "availability": "https://schema.org/InStock", "url": "https://burrow.com/products/nomad-plus-armchair?variant=52087549034798"}}]}</script>
  `;
}

describe('extractFromHtml (Burrow)', () => {
  it('reads name, price and l/d/h (already inches) from the real Nomad Sofa fixture', () => {
    const result = extractFromHtml(nomadSofaHtml());
    expect(result).toEqual({
      name: 'Nomad Sofa',
      retailer: 'Burrow',
      price: '$1949',
      item: { l: 85, d: 35, h: 33 },
    });
  });

  it('reads a second real fixture (Nomad Armchair) correctly', () => {
    const result = extractFromHtml(nomadArmchairHtml());
    expect(result).toEqual({
      name: 'Nomad Armchair',
      retailer: 'Burrow',
      price: '$859',
      item: { l: 34, d: 35, h: 33 },
    });
  });

  it('returns null when there is no dimensions-container on the page', () => {
    const html = `<script type="application/ld+json">{"@type": "ProductGroup", "name": "Mystery Sofa", "hasVariant": []}</script>`;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when the table has no General Dimensions row', () => {
    const html = `
      <div id="dimensions-container-123" class="_1kdar2g0">
        <table><tbody>
          <tr><td>Seat Height</td><td>17“</td></tr>
        </tbody></table>
      </div>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('falls back to name "Item" and no price when the ProductGroup JSON-LD block is missing entirely', () => {
    const html = `
      <div id="dimensions-container-999" class="_1kdar2g0">
        <table><tbody>
          <tr><td>General Dimensions</td><td>30“ L x 28“ D x 26“ H</td></tr>
        </tbody></table>
      </div>
    `;
    expect(extractFromHtml(html)).toEqual({
      name: 'Item',
      retailer: 'Burrow',
      price: undefined,
      item: { l: 30, d: 28, h: 26 },
    });
  });

  // Synthetic (not captured from a real page) — real products checked so far
  // happened to always have the rendered dimensions-container variant at
  // index 0 of hasVariant, so this constructs a case where it's index 1
  // instead, to confirm the price is matched by the `variant=<id>` query
  // param on `offers.url` rather than assumed to be hasVariant[0].
  it('matches price by variant id rather than defaulting to hasVariant[0]', () => {
    const html = `
      <div id="dimensions-container-222" class="_1kdar2g0">
        <table><tbody>
          <tr><td>General Dimensions</td><td>40“ L x 30“ D x 30“ H</td></tr>
        </tbody></table>
      </div>
      <script type="application/ld+json">{"@type": "ProductGroup", "name": "Test Product", "hasVariant": [{"offers": {"price": "111.0", "url": "https://burrow.com/products/test?variant=111"}}, {"offers": {"price": "222.0", "url": "https://burrow.com/products/test?variant=222"}}]}</script>
    `;
    const result = extractFromHtml(html);
    expect(result?.price).toBe('$222');
  });
});
