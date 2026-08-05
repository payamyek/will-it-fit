import { extractFromHtml } from './parse-product-page';

function htmlWithJsonLd(json: unknown): string {
  return `<html><head><script type="application/ld+json">${JSON.stringify(json)}</script></head></html>`;
}

describe('extractFromHtml', () => {
  it('extracts name, retailer, price, and dimensions from a Product JSON-LD block', () => {
    const html = htmlWithJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Grove 3-Seat Sofa',
      brand: { name: 'Article' },
      offers: { '@type': 'Offer', price: '1299', priceCurrency: 'USD' },
      length: 84,
      depth: 38,
      height: 33,
    });

    expect(extractFromHtml(html)).toEqual({
      name: 'Grove 3-Seat Sofa',
      retailer: 'Article',
      price: '$1299',
      item: { l: 84, d: 38, h: 33 },
    });
  });

  it('finds a Product node nested inside an @graph array', () => {
    const html = htmlWithJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', name: 'Grove Sofa Page' },
        { '@type': 'Product', name: 'Grove 3-Seat Sofa', length: 84, depth: 38, height: 33 },
      ],
    });

    expect(extractFromHtml(html)?.name).toBe('Grove 3-Seat Sofa');
  });

  it('falls back to width when length is absent', () => {
    const html = htmlWithJsonLd({ '@type': 'Product', name: 'Item', width: 61, depth: 34, height: 29 });
    expect(extractFromHtml(html)?.item).toEqual({ l: 61, d: 34, h: 29 });
  });

  it('returns null when there is no structured data', () => {
    expect(extractFromHtml('<html><body>no data here</body></html>')).toBeNull();
  });

  it('returns null when dimensions are missing', () => {
    const html = htmlWithJsonLd({ '@type': 'Product', name: 'Item with no dims' });
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null on malformed JSON-LD rather than throwing', () => {
    const html = '<html><head><script type="application/ld+json">{not valid json</script></head></html>';
    expect(extractFromHtml(html)).toBeNull();
  });
});
