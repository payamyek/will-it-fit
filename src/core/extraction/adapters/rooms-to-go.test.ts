import { extractFromHtml } from './rooms-to-go';

// Trimmed from the real JSON-LD block captured against
// roomstogo.com/furniture/product/salgado-beige-sofa/10104468 on 2026-08-04
// (description and image array shortened; all other fields verbatim,
// including the exact "Dimensions" additionalProperty string, which was
// independently confirmed against the same page's embedded RSC flight
// payload: itemizedDimensions height 37.00 / width 87.00 / depth 38.00).
function salgadoHtml() {
  return `
    <html><head>
    <script type="application/ld+json">
    {"@context":"https://schema.org","@graph":[{"@type":"Product","@id":"https://www.roomstogo.com/furniture/product/salgado-beige-sofa/10104468#product","name":"Salgado Beige Chenille Fabric Sofa","description":"Keep things casual, comfortable and altogether cool.","sku":"10104468","mpn":"101-AU968","url":"https://www.roomstogo.com/furniture/product/salgado-beige-sofa/10104468","image":["https://assets.roomstogo.com/v2/50262818_s-lr-fusf-3010-beige-salgado-ho-shot0438947_primary-view_hq_image-item.webp"],"brand":{"@type":"Brand","name":"Rooms To Go"},"category":"Furniture > Sofas","color":"beige","material":"fabric","aggregateRating":{"@type":"AggregateRating","ratingValue":4.7,"reviewCount":74,"bestRating":5,"worstRating":1},"additionalProperty":[{"@type":"PropertyValue","name":"Collection","value":"salgado"},{"@type":"PropertyValue","name":"Dimensions","value":"87\\"w x 38\\"d x 37\\"h"},{"@type":"PropertyValue","name":"Decor","value":"transitional"},{"@type":"PropertyValue","name":"Movement","value":"stationary"}],"offers":{"@type":"Offer","url":"https://www.roomstogo.com/furniture/product/salgado-beige-sofa/10104468","priceCurrency":"USD","price":599.99,"priceValidUntil":"2026-09-04","itemCondition":"https://schema.org/NewCondition","availability":"https://schema.org/OutOfStock","seller":{"@type":"Organization","name":"Rooms To Go"}}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://www.roomstogo.com"}]}]}
    </script>
    </head><body></body></html>
  `;
}

// Trimmed from the real JSON-LD block captured against
// roomstogo.com/furniture/product/riley-beige-sofa/10125169 on 2026-08-04 —
// picked as a second fixture because its Dimensions value has a decimal
// ("37.75\"d") and its additionalProperty array orders Dimensions
// differently, and because its offer availability is PreOrder rather than
// OutOfStock (confirms extraction doesn't care about stock status).
function rileyHtml() {
  return `
    <script type="application/ld+json">
    {"@context":"https://schema.org","@graph":[{"@type":"Product","name":"Riley Beige Chenille Fabric Sofa","sku":"10125169","url":"https://www.roomstogo.com/furniture/product/riley-beige-sofa/10125169","additionalProperty":[{"@type":"PropertyValue","name":"Collection","value":"riley"},{"@type":"PropertyValue","name":"Dimensions","value":"89\\"w x 37.75\\"d x 38\\"h"},{"@type":"PropertyValue","name":"Decor","value":"transitional"},{"@type":"PropertyValue","name":"Movement","value":"stationary"}],"offers":{"@type":"Offer","priceCurrency":"USD","price":599.99,"availability":"https://schema.org/PreOrder"}}]}
    </script>
  `;
}

describe('extractFromHtml (Rooms To Go)', () => {
  it('parses name, price and l/d/h from the "Dimensions" additionalProperty entry', () => {
    const result = extractFromHtml(salgadoHtml());
    expect(result).toEqual({
      name: 'Salgado Beige Chenille Fabric Sofa',
      retailer: 'Rooms To Go',
      price: '$599.99',
      item: { l: 87, d: 38, h: 37 },
    });
  });

  it('handles a decimal dimension and an out-of-order additionalProperty array', () => {
    const result = extractFromHtml(rileyHtml());
    expect(result).toEqual({
      name: 'Riley Beige Chenille Fabric Sofa',
      retailer: 'Rooms To Go',
      price: '$599.99',
      item: { l: 89, d: 37.75, h: 38 },
    });
  });

  it('returns null when there is no ld+json Product block at all', () => {
    const html = '<html><head><title>Sofas | Rooms To Go</title></head><body></body></html>';
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when the Product node has no "Dimensions" additionalProperty entry', () => {
    const html = `
      <script type="application/ld+json">
      {"@graph":[{"@type":"Product","name":"Mystery Item","additionalProperty":[{"@type":"PropertyValue","name":"Collection","value":"mystery"}],"offers":{"price":"10"}}]}
      </script>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null rather than guessing when the Dimensions value is in an unrecognised format', () => {
    const html = `
      <script type="application/ld+json">
      {"@graph":[{"@type":"Product","name":"Mystery Item","additionalProperty":[{"@type":"PropertyValue","name":"Dimensions","value":"87 x 38 x 37 in"}],"offers":{"price":"10"}}]}
      </script>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });
});
