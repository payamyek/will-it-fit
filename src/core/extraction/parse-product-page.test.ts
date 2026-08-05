import { extractFromHtml, parseProductPage } from './parse-product-page';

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

describe('parseProductPage', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('fills in the retailer name from the registry when the page omits a brand', async () => {
    const html = htmlWithJsonLd({ '@type': 'Product', name: 'Some Chair', length: 30, depth: 28, height: 26 });
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(html) }) as unknown as typeof fetch;

    const result = await parseProductPage('https://www.westelm.com/product/some-chair');
    expect(result?.retailer).toBe('West Elm');
  });

  it('prefers the retailer named in the page itself over the registry', async () => {
    const html = htmlWithJsonLd({
      '@type': 'Product',
      name: 'Some Chair',
      brand: { name: 'West Elm Canada' },
      length: 30,
      depth: 28,
      height: 26,
    });
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve(html) }) as unknown as typeof fetch;

    const result = await parseProductPage('https://www.westelm.com/product/some-chair');
    expect(result?.retailer).toBe('West Elm Canada');
  });

  it('returns null when the fetch response is not ok', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
    expect(await parseProductPage('https://article.com/product/1')).toBeNull();
  });

  it('uses a retailer adapter over the generic HTML path when one is registered', async () => {
    const graphQLResult = {
      data: {
        product: {
          name: 'NILLIE',
          price_range: { minimum_price: { regular_price: { value: 1979, currency: 'CAD' } } },
          variants: [
            {
              product: {
                id: 62381,
                custom_attributesV2: { items: [{ code: 'width', value: '168' }, { code: 'height', value: '83' }, { code: 'length', value: '104' }] },
              },
            },
          ],
        },
      },
    };
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(graphQLResult) });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await parseProductPage('https://www.structube.com/en_ca/nillie-loveseat-66-03-09?pid=62381');
    expect(result).toEqual({ name: 'Nillie', retailer: 'Structube', price: '$1979', item: { l: 66.1, d: 40.9, h: 32.7 } });
    expect(fetchMock).toHaveBeenCalledWith('https://www.structube.com/graphql', expect.objectContaining({ method: 'POST' }));
  });

  it('falls back to the generic HTML path when the adapter cannot extract anything', async () => {
    const html = htmlWithJsonLd({ '@type': 'Product', name: 'Nillie', length: 66.1, depth: 40.9, height: 32.7 });
    const fetchMock = jest.fn((url: string) =>
      url.includes('/graphql')
        ? Promise.resolve({ ok: true, json: () => Promise.resolve({ data: { product: null } }) })
        : Promise.resolve({ ok: true, text: () => Promise.resolve(html) }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await parseProductPage('https://www.structube.com/en_ca/nillie-loveseat-66-03-09?pid=62381');
    expect(result).toEqual({ name: 'Nillie', retailer: 'Structube', item: { l: 66.1, d: 40.9, h: 32.7 } });
  });
});
