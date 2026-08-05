import { extractFromIkeaHtml } from './ikea';

// Trimmed from the real JSON-LD block captured against
// ikea.com/us/en/p/kivik-sofa-tibbleby-beige-gray-s39440593/ on 2026-08-04.
function kivikHtml() {
  return `
    <html><head>
    <script type="application/ld+json">
    {"@context":"https://schema.org/","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Products","item":"https://www.ikea.com/us/en/cat/products-products/"}]}
    </script>
    <script type="application/ld+json">
    {"@context":"https://schema.org/","@type":"Product","brand":{"@type":"Brand","name":"IKEA"},"category":"Three-seat sofas","color":"beige, gray","depth":"37 3/8 \\"","height":"32 5/8 \\"","material":"Fabric","mpn":"394.405.93","name":"KIVIK Sofa - Tibbleby beige/gray","offers":{"@type":"Offer","availability":"https://schema.org/InStock","price":"799","priceCurrency":"USD"},"sku":"394.405.93","url":"https://www.ikea.com/us/en/p/kivik-sofa-tibbleby-beige-gray-s39440593/","width":"89 3/4 \\""}
    </script>
    </head><body></body></html>
  `;
}

// Trimmed from the real JSON-LD block captured against
// ikea.com/us/en/p/nordviken-chair-black-40369109/ on 2026-08-04.
function chairHtml() {
  return `
    <html><head>
    <script type="application/ld+json">
    {"@context":"https://schema.org/","@type":"Product","brand":{"@type":"Brand","name":"IKEA"},"category":"Dining chairs","color":"black","depth":"21 1/4 \\"","height":"38 1/4 \\"","material":"Solid wood, Wood veneer","mpn":"403.691.09","name":"NORDVIKEN Chair - black","offers":{"@type":"Offer","availability":"https://schema.org/InStock","price":"65","priceCurrency":"USD"},"sku":"403.691.09","url":"https://www.ikea.com/us/en/p/nordviken-chair-black-40369109/","width":"17 3/8 \\""}
    </script>
    </head><body></body></html>
  `;
}

describe('extractFromIkeaHtml', () => {
  it('parses fractional-inch width/depth/height from the JSON-LD Product node', () => {
    const result = extractFromIkeaHtml(kivikHtml());
    expect(result).toEqual({
      name: 'KIVIK Sofa - Tibbleby beige/gray',
      retailer: 'IKEA',
      price: '$799',
      item: { l: 89.8, d: 37.4, h: 32.6 },
    });
  });

  it('handles a second real fixture (chair) without a leading BreadcrumbList block', () => {
    const result = extractFromIkeaHtml(chairHtml());
    expect(result).toEqual({
      name: 'NORDVIKEN Chair - black',
      retailer: 'IKEA',
      price: '$65',
      item: { l: 17.4, d: 21.3, h: 38.3 },
    });
  });

  it('returns null when there is no ld+json Product block at all', () => {
    const html = '<html><head><title>Products - IKEA</title></head><body></body></html>';
    expect(extractFromIkeaHtml(html)).toBeNull();
  });

  it('returns null when width/depth/height are missing from the Product node', () => {
    const html = `
      <script type="application/ld+json">
      {"@type":"Product","name":"Mystery Item","offers":{"price":"10"}}
      </script>
    `;
    expect(extractFromIkeaHtml(html)).toBeNull();
  });

  it('returns null rather than guessing when a dimension is in an unrecognised (e.g. metric) format', () => {
    const html = `
      <script type="application/ld+json">
      {"@type":"Product","name":"Mystery Item","width":"95 cm","depth":"37 3/8 \\"","height":"32 5/8 \\"","offers":{"price":"10"}}
      </script>
    `;
    expect(extractFromIkeaHtml(html)).toBeNull();
  });
});
