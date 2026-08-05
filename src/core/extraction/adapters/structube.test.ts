import { extractFromGraphQLResponse } from './structube';

// Trimmed from a real response captured against structube.com/en_ca/nillie-...-66-03-09?pid=62381
function graphQLResponse() {
  return {
    data: {
      product: {
        name: 'NILLIE',
        price_range: { minimum_price: { regular_price: { value: 1979, currency: 'CAD' } } },
        variants: [
          {
            product: {
              id: 62381,
              custom_attributesV2: {
                items: [
                  { code: 'name', value: 'NILLIE' },
                  { code: 'width', value: '168' },
                  { code: 'height', value: '83' },
                  { code: 'length', value: '104' },
                  { code: 'color' }, // attributes with no value come back with no `value` key at all
                ],
              },
            },
          },
          {
            product: {
              id: 62387,
              custom_attributesV2: {
                items: [
                  { code: 'width', value: '168' },
                  { code: 'height', value: '83' },
                  { code: 'length', value: '104' },
                ],
              },
            },
          },
        ],
      },
    },
  };
}

describe('extractFromGraphQLResponse', () => {
  it('picks the variant matching pid and converts cm to inches', () => {
    const result = extractFromGraphQLResponse(graphQLResponse(), '62381');
    expect(result).toEqual({
      name: 'Nillie',
      retailer: 'Structube',
      price: '$1979',
      item: { l: 66.1, d: 40.9, h: 32.7 },
    });
  });

  it('falls back to the first variant when pid is absent', () => {
    const result = extractFromGraphQLResponse(graphQLResponse(), null);
    expect(result?.item).toEqual({ l: 66.1, d: 40.9, h: 32.7 });
  });

  it('falls back to the first variant when pid matches no variant', () => {
    const result = extractFromGraphQLResponse(graphQLResponse(), '99999');
    expect(result?.item).toEqual({ l: 66.1, d: 40.9, h: 32.7 });
  });

  it('returns null when there is no product in the response', () => {
    expect(extractFromGraphQLResponse({ data: { product: null } }, '62381')).toBeNull();
  });

  it('returns null when the matched variant has no dimension attributes', () => {
    const json = { data: { product: { name: 'X', variants: [{ product: { id: 1, custom_attributesV2: { items: [] } } }] } } };
    expect(extractFromGraphQLResponse(json, '1')).toBeNull();
  });
});
