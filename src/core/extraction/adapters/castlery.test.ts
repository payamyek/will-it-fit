import { extractFromHtml } from './castlery';

// Trimmed from the real JSON-LD block captured against
// castlery.com/us/products/dawson-sofa on 2026-08-05 (description, reviews
// and most additionalProperty/hasVariant entries shortened; the "Dimension"
// value and its surrounding shape are verbatim). Cross-checked against the
// same page's embedded RSC `general_dimensions` state, which independently
// reports the identical `W89.8" x D44.9" x H31.9"` — the two occurrences on
// the page agree.
function dawsonHtml() {
  return `
    <html><head>
    <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"item":{"@id":"/ussofas","name":"Sofas"}}]}
    </script>
    <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"Product","@id":"https://www.castlery.com/us/products/dawson-sofa","sku":"AS-000374-NG4001","name":"Dawson Sofa","productGroupID":2514,"description":"Feather-filled and deeply cushioned.","brand":{"@type":"Brand","name":"Castlery","url":"https://www.castlery.com/us"},"category":"3 Seater Sofas","offers":{"@type":"Offer","sku":"AS-000374-NG4001","priceCurrency":"USD","price":2298,"url":"https://www.castlery.com/us/products/dawson-sofa?frame_cover=removable&material=beach_linen","availability":"https://schema.org/InStock"},"additionalProperty":[{"@type":"PropertyValue","name":"Frame","value":"Engineered wood and plywood"},{"@type":"PropertyValue","name":"Dimension","value":"W89.8\\" x D44.9\\" x H31.9\\""},{"@type":"PropertyValue","name":"Seating depth","value":"24.4\\""}],"hasVariant":[{"@type":"Product","sku":"AS-000374-NG4001","image":"https://res.cloudinary.com/castlery/image.jpg"},{"@type":"Product","sku":"AS-000374-NG4002","image":"https://res.cloudinary.com/castlery/image2.jpg"}]}
    </script>
    </head><body>
    <script>self.__next_f.push([1,"...\\"product_dimensions\\":[{\\"name\\":\\"general_dimensions\\",\\"presentation\\":\\"Dimension\\",\\"value\\":\\"W89.8\\\\\\" x D44.9\\\\\\" x H31.9\\\\\\"\\",\\"is_public\\":true}]..."])</script>
    </body></html>
  `;
}

// Trimmed from the real JSON-LD block captured against
// castlery.com/us/products/mori-performance-fabric-l-shape-sectional-sofa on
// 2026-08-05. L-shape sectionals report a compound width (chaise arm vs. the
// other side, e.g. "W116.3\"/72.4\"") because the item isn't a simple
// rectangular box — this is real, verbatim captured text, not a fabricated
// edge case.
function moriHtml() {
  return `
    <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"Product","@id":"https://www.castlery.com/us/products/mori-performance-fabric-l-shape-sectional-sofa","sku":"AS-000879-PG4001-NA","name":"Mori Performance Fabric L-Shape Sectional Couch","offers":{"@type":"Offer","priceCurrency":"USD","price":5497,"availability":"https://schema.org/InStock"},"additionalProperty":[{"@type":"PropertyValue","name":"Dimension","value":"W116.3\\"/72.4\\" x D116.3\\" x H32.1\\""},{"@type":"PropertyValue","name":"Seating depth","value":"27.6\\" (without pillow)"}]}
    </script>
  `;
}

// Trimmed from the real page captured against
// castlery.com/us/products/allura-dining-table?length=2_2m on 2026-08-05 —
// a genuine, confirmed Castlery caching bug: `sku`/`price` in the top-level
// JSON-LD correctly reflect the requested 220cm/86.6" variant, but the
// page's default embedded "Dimension" block is stale and still reports the
// 180cm/70.9" variant. A second, correct `general_dimensions` block (86.6")
// is embedded deeper in the page's per-SKU RSC state. Two disagreeing values
// on the same page — this adapter must refuse to guess which is current.
function alluraStaleVariantHtml() {
  return `
    <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"Product","@id":"https://www.castlery.com/us/products/allura-dining-table","sku":"AS-000927","name":"Allura Dining Table","offers":{"@type":"Offer","sku":"AS-000927","priceCurrency":"USD","price":1189,"url":"https://www.castlery.com/us/products/allura-dining-table?length=2_2m","availability":"https://schema.org/InStock"},"additionalProperty":[{"@type":"PropertyValue","name":"Dimension","value":"W70.9\\" x D37.4\\" x H29.9\\""}],"hasVariant":[{"@type":"Product","sku":"AS-000926"},{"@type":"Product","sku":"AS-000927"}]}
    </script>
    <script>self.__next_f.push([1,"...\\"variants\\":[{\\"id\\":27361,\\"name\\":\\"Allura Dining Table, 86.6\\\\\\"\\",\\"sku\\":\\"AS-000927\\",\\"variant_properties\\":{\\"product_dimensions\\":[{\\"name\\":\\"general_dimensions\\",\\"presentation\\":\\"Dimension\\",\\"value\\":\\"W86.6\\\\\\" x D41.3\\\\\\" x H29.9\\\\\\"\\",\\"is_public\\":true}]}}]..."])</script>
  `;
}

// Trimmed from the real JSON-LD block captured against
// castlery.com/sg/products/hugg-nesting-rectangular-coffee-table on
// 2026-08-05 — confirms non-US Castlery locales use centimetres with a
// completely different, multi-part "Table: ...; Ottoman: ..." shape and no
// inch mark at all. `extractCastlery` (the network wrapper) refuses any URL
// whose path isn't `/us/...` before ever fetching, but this fixture proves
// the regex itself would find no match on this shape even as a second line
// of defense.
function singaporeHtml() {
  return `
    <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"Product","@id":"https://www.castlery.com/sg/products/hugg-nesting-rectangular-coffee-table","sku":"AS-000633-AR4001-CT","name":"Hugg Nesting Rectangular Coffee Table","offers":{"@type":"Offer","priceCurrency":"SGD","price":799,"availability":"https://schema.org/InStock"},"additionalProperty":[{"@type":"PropertyValue","name":"Dimension","value":"Table: W110 x D55 x H43.2cm; Ottoman: W55.5 x D53.5 x H39cm"}]}
    </script>
  `;
}

describe('extractFromHtml (Castlery)', () => {
  it('parses name, price and l/d/h from the "Dimension" additionalProperty entry when it agrees with the embedded RSC state', () => {
    const result = extractFromHtml(dawsonHtml());
    expect(result).toEqual({
      name: 'Dawson Sofa',
      retailer: 'Castlery',
      price: '$2298',
      item: { l: 89.8, d: 44.9, h: 31.9 },
    });
  });

  it('returns null for an L-shape sectional with a compound width (not a simple rectangular box)', () => {
    expect(extractFromHtml(moriHtml())).toBeNull();
  });

  it('returns null rather than guessing when the page has two disagreeing "W x D x H" values (stale-cache variant bug)', () => {
    expect(extractFromHtml(alluraStaleVariantHtml())).toBeNull();
  });

  it('returns null for a centimetre-locale page (no inch-anchored match found)', () => {
    expect(extractFromHtml(singaporeHtml())).toBeNull();
  });

  it('returns null when there is no ld+json Product block at all', () => {
    const html = '<html><head><title>Sofas | Castlery</title></head><body></body></html>';
    expect(extractFromHtml(html)).toBeNull();
  });
});
