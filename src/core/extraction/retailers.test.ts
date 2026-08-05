import { findRetailer, RETAILERS } from './retailers';

describe('findRetailer', () => {
  it('matches a bare hostname', () => {
    expect(findRetailer('https://article.com/product/grove-sofa')?.name).toBe('Article');
  });

  it('matches a hostname with www.', () => {
    expect(findRetailer('https://www.ikea.com/us/en/p/some-item')?.name).toBe('IKEA');
  });

  it('matches a subdomain of a registered hostname', () => {
    expect(findRetailer('https://shop.westelm.com/product/123')?.name).toBe('West Elm');
  });

  it('does not match an unrelated domain that merely contains the hostname as a substring', () => {
    expect(findRetailer('https://notarticle.com/product/1')).toBeUndefined();
  });

  it('returns undefined for an unregistered retailer', () => {
    expect(findRetailer('https://example.com/product/1')).toBeUndefined();
  });

  it('returns undefined for an invalid URL rather than throwing', () => {
    expect(findRetailer('not a url')).toBeUndefined();
  });

  it('has no duplicate hostnames across entries', () => {
    const seen = new Set<string>();
    for (const retailer of RETAILERS) {
      for (const hostname of retailer.hostnames) {
        expect(seen.has(hostname)).toBe(false);
        seen.add(hostname);
      }
    }
  });
});
