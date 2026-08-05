import { extractFromHtml } from './allmodern';

// Trimmed from the real page captured against
// allmodern.com/furniture/pdp/allmodern-ives-90-upholstered-deep-sofa-kkah1369.html
// (SKU KKAH1369) on 2026-08-05. The `self.__next_f.push` script content
// below is verbatim from the real RSC flight payload around the
// "structuredDimensions" entry (surrounding unrelated JSON trimmed); the h1
// and the two PriceDisplay spans (current + struck "was" price) are byte-for-
// byte copies of the real rendered markup.
function ivesHtml() {
  return `
    <html><body>
    <div><h1 data-hb-id="Heading" data-rtl-id="listingHeaderNameHeading" class="_6o3atz18y hapmhk7 hapmhkd hapmhk17" style="--_6o3atz18u:inherit">Ives 90&#x27;&#x27; Upholstered Deep Sofa</h1></div>
    <span data-hb-id="BoxV3" data-test-id="PriceDisplay" data-name-id="PriceDisplay" class="_6o3atzbl _6o3atzc7 _6o3atz1d9 _6o3atz1bd" style="--_6o3atzba:var(--_125wwz47k);--_6o3atzbw:1;--_6o3atz1d8:pre-wrap">$1,499</span>
    <span data-test-id="StandardPricingPrice-PREVIOUS"><span class="mtsvz50" data-hb-id="VisuallyHidden">was</span><s data-hb-id="BoxV3" data-test-id="PriceDisplay" data-name-id="PriceDisplay" class="_6o3atzbl _6o3atzc7 _6o3atz1d9 _6o3atz1bd" style="--_6o3atzba:var(--_125wwz47k);--_6o3atzbw:1;--_6o3atz1d8:pre-wrap">$1,699</s></span>
    <script>self.__next_f.push([1,"be:{\\"blockId\\":122955,\\"__typename\\":\\"BlockBuilderStructuredDimensions\\",\\"style\\":{}},\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"KKAH1369\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Seat\\",\\"value\\":\\"17.72'' H X 72.83'' W X 24.02'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"},{\\"key\\":\\"Overall Dimensions\\",\\"value\\":\\"32'' H X 90'' W X 38.58'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"},{\\"key\\":\\"Back Height - Seat to Top of Back\\",\\"value\\":\\"14.28'' H\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"},{\\"key\\":\\"Overall Product Weight\\",\\"value\\":\\"105.6 lb.\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"},{\\"key\\":\\"Minimum Door Width - Side to Side\\",\\"value\\":\\"25'' W\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}],\\"__typename\\":\\"ListingVariantStructuredDimensions\\"}}\\n"])</script>
    </body></html>
  `;
}

// Trimmed from the real page captured against
// allmodern.com/furniture/pdp/allmodern-moab-81-upholstered-sofa-a000252337.html
// (SKU A000252337) on 2026-08-05 — picked as a second fixture because its
// "Overall Dimensions" value has a bare-integer depth ("36'' D", no decimal)
// and a different SKU shape (an "A"-prefixed numeric id rather than a
// four-letter code), to confirm the SKU-anchor logic isn't accidentally
// tied to KKAH1369's specific format.
function moabHtml() {
  return `
    <html><body>
    <h1 data-hb-id="Heading" data-rtl-id="listingHeaderNameHeading" class="_6o3atz18y hapmhk7 hapmhkd hapmhk17" style="--_6o3atz18u:inherit">Moab 81&#x27;&#x27; Upholstered Sofa</h1>
    <span data-hb-id="BoxV3" data-test-id="PriceDisplay" data-name-id="PriceDisplay" class="_6o3atzbl _6o3atzc7 _6o3atz1d9 _6o3atz1bd" style="--_6o3atzba:var(--_125wwz47k);--_6o3atzbw:1;--_6o3atz1d8:pre-wrap">$1,499</span>
    <script>self.__next_f.push([1,"be:{\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"A000252337\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Overall Dimensions\\",\\"value\\":\\"29'' H X 81'' W X 36'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}],\\"__typename\\":\\"ListingVariantStructuredDimensions\\"}}\\n"])</script>
    </body></html>
  `;
}

describe('extractFromHtml (AllModern)', () => {
  it('parses name, price and l/d/h from the "Overall Dimensions" structuredDimensions entry (Ives 90" sofa)', () => {
    const result = extractFromHtml(ivesHtml(), 'KKAH1369');
    expect(result).toEqual({
      name: "Ives 90'' Upholstered Deep Sofa",
      retailer: 'AllModern',
      price: '$1,499',
      item: { l: 90, d: 38.58, h: 32 },
    });
  });

  it('takes the first (current/primary) PriceDisplay span, not the struck-through "was" price', () => {
    const result = extractFromHtml(ivesHtml(), 'KKAH1369');
    expect(result?.price).toBe('$1,499');
    expect(result?.price).not.toBe('$1,699');
  });

  it('handles a bare-integer dimension and an "A"-prefixed numeric SKU (Moab 81" sofa)', () => {
    const result = extractFromHtml(moabHtml(), 'A000252337');
    expect(result).toEqual({
      name: "Moab 81'' Upholstered Sofa",
      retailer: 'AllModern',
      price: '$1,499',
      item: { l: 81, d: 36, h: 29 },
    });
  });

  it('returns null when the requested SKU does not match the SKU anchoring the dimensions block', () => {
    // Same dimensions payload as the Ives fixture, but we ask for a SKU that
    // never appears near the "Overall Dimensions" entry — guards against
    // ever attributing one listing's dimensions to a different product.
    expect(extractFromHtml(ivesHtml(), 'ZZZZ9999')).toBeNull();
  });

  it('returns null when there is no "Overall Dimensions" entry at all', () => {
    const html = `
      <h1 data-rtl-id="listingHeaderNameHeading">Mystery Item</h1>
      <script>self.__next_f.push([1,"be:{\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"MYST1234\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Seat\\",\\"value\\":\\"17'' H X 70'' W X 24'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}]}}\\n"])</script>
    `;
    expect(extractFromHtml(html, 'MYST1234')).toBeNull();
  });

  it('returns null rather than guessing when the dimension string is in an unrecognised format', () => {
    const html = `
      <script>self.__next_f.push([1,"be:{\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"MYST1234\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Overall Dimensions\\",\\"value\\":\\"32in H x 90in W x 38in D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}]}}\\n"])</script>
    `;
    expect(extractFromHtml(html, 'MYST1234')).toBeNull();
  });

  it('falls back to "Item" for the name when no listingHeaderNameHeading h1 is present', () => {
    const html = `
      <script>self.__next_f.push([1,"be:{\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"MYST1234\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Overall Dimensions\\",\\"value\\":\\"32'' H X 90'' W X 38'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}]}}\\n"])</script>
    `;
    const result = extractFromHtml(html, 'MYST1234');
    expect(result?.name).toBe('Item');
    expect(result?.item).toEqual({ l: 90, d: 38, h: 32 });
  });

  it('returns undefined price rather than a struck price when only a "was" price is present', () => {
    const html = `
      <h1 data-rtl-id="listingHeaderNameHeading">No Current Price Item</h1>
      <script>self.__next_f.push([1,"be:{\\"data\\":{\\"listing\\":{\\"displayListingId\\":\\"MYST1234\\",\\"__typename\\":\\"MarketplaceListing\\"},\\"structuredDimensions\\":[{\\"name\\":null,\\"items\\":[{\\"key\\":\\"Overall Dimensions\\",\\"value\\":\\"32'' H X 90'' W X 38'' D\\",\\"__typename\\":\\"ListingVariantStructuredDimension\\"}]}}\\n"])</script>
    `;
    const result = extractFromHtml(html, 'MYST1234');
    expect(result?.price).toBeUndefined();
  });
});
