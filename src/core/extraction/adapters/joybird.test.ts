import { extractFromHtml } from './joybird';

// Trimmed from a real page fetch of
// joybird.com/apartment-sofas/korver-apartment-sofa/ (2026-08-04). The real
// page has ~7.2k chars between the product anchor and the width attribute,
// and ~16.7k chars to the price — this fixture keeps the same ordering and
// exact substrings but drops the filler in between, which is fine since the
// extractor just scans forward within a window, not at fixed offsets.
function pageHtml() {
  return `<script>(window[Symbol.for("ApolloSSRDataTransport")] ??= []).push({"rehydrate":{"_R_1clubrkdbH1_":{"data":{"basicDetails":{"__typename":"Product","id":6657,"sku":"JB12808910","slug":"korver-apartment-sofa","name":"Korver Apartment Sofa","discontinued":0,"attributes":[{"__typename":"Attribute","code":"arm_height","label":"Arm Height (in.)","name":"Arm Height (in.)","value":"24"},{"__typename":"Attribute","code":"seat_height","label":"Seat Height (in.)","name":"Seat Height (in.)","value":"19"},{"__typename":"Attribute","code":"width","label":"Width (In.)","name":"Width (In.)","value":"62"},{"__typename":"Attribute","code":"depth","label":"Depth (In.)","name":"Depth (In.)","value":"35"},{"__typename":"Attribute","code":"height","label":"Height (In.)","name":"Height (In.)","value":"33"}],"meta":{"__typename":"ProductMeta","id":6657,"price":{"__typename":"ProductPriceMeta","discount_percent":30,"final_price":1379,"original_price":1970,"max_discount_percent":30}}}}}}})</script>`;
}

describe('extractFromHtml (Joybird)', () => {
  it('reads name, price and l/d/h (already inches) from the embedded Apollo SSR cache', () => {
    const result = extractFromHtml(pageHtml(), 'korver-apartment-sofa');
    expect(result).toEqual({
      name: 'Korver Apartment Sofa',
      retailer: 'Joybird',
      price: '$1379',
      item: { l: 62, d: 35, h: 33 },
    });
  });

  it('returns null when the slug has no matching product anchor on the page', () => {
    expect(extractFromHtml(pageHtml(), 'some-other-sofa')).toBeNull();
  });

  it('returns null when the matched product has no dimension attributes', () => {
    const html = `"__typename":"Product","id":1,"sku":"X","slug":"no-dims-item","name":"No Dims Item","attributes":[{"__typename":"Attribute","code":"weight","label":"Weight","name":"Weight","value":"12"}]`;
    expect(extractFromHtml(html, 'no-dims-item')).toBeNull();
  });
});
