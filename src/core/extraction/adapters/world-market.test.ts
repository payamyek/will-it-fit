import { extractFromHtml } from './world-market';

// Trimmed from a real page fetch of
// worldmarket.com/p/grandon-faux-mohair-tufted-bench-seat-mid-century-sofa-130111.html
// (2026-08-05). `ProductGroup` JSON-LD (colour varies) — description text
// shortened, everything else real. Keeps the real "Dimensions" accordion
// card structure, including the non-"Overall" `Seat`/`Floor to...` lines and
// the "Shipping Dimensions" line (no "overall" keyword) in the *same* card,
// and the following "Shipping & Returns" accordion's opening tag, to confirm
// the parser scopes to just the "Dimensions" card and ignores both.
function grandonSofaHtml() {
  return `
    <script type="application/ld+json" id="product-schema">
    {"@context":"http://schema.org/","@type":"ProductGroup","name":"Grandon Faux Mohair Tufted Bench Seat Mid Century Sofa","description":"Extending a wide and deep box-tufted bench seat...","url":"https://www.worldmarket.com/p/grandon-faux-mohair-tufted-bench-seat-mid-century-sofa-646073.html","productGroupID":"646073","variesBy":["https://schema.org/color"],"hasVariant":[{"@context":"http://schema.org/","@type":"Product","name":"Ochre Faux Mohair Grandon Faux Mohair Tufted Bench Seat Mid Century Sofa","mpn":"646073","sku":"646073","offers":{"url":"https://www.worldmarket.com/p/grandon-faux-mohair-tufted-bench-seat-mid-century-sofa-130111.html?dwvar_130111_color=ochrefauxmohair","@type":"Offer","priceCurrency":"USD","price":"1199.99","availability":"http://schema.org/InStock"},"color":"Ochre Faux Mohair"}]}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="130111"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>Overall: 84.25"W x 36.75"D x 34.25"H, 115 lbs.</li>
<li>Seat: 72.25"W x 24"D</li>
<li>Floor to top of seat: 19"H</li>
<li>Top of seat to top of back: 15.25"H</li></ul>
<ul><b>Shipping Dimensions:</b></li>
<li>84.75"W x 38"D x 25.75"H, 125 lbs.</li></ul>
        </div>
    </div>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Shipping &amp; Returns"
        data-id="130111"
    >
  `;
}

// Trimmed from a real page fetch of
// worldmarket.com/p/cailen-mocha-live-edge-wood-and-resin-dining-table-589815.html
// (2026-08-05). Single-SKU `Product` JSON-LD. Exercises the `{L, W, H}` table
// axis case (W means front-to-back depth here, not width) and a decimal
// height (30.2).
function cailenTableHtml() {
  return `
    <script type="application/ld+json">
    {"@context":"http://schema.org/","@type":"Product","name":"Cailen Mocha Live Edge Wood and Resin Dining Table","sku":"589815","offers":{"url":"https://www.worldmarket.com/p/cailen-mocha-live-edge-wood-and-resin-dining-table-589815.html","@type":"Offer","priceCurrency":"USD","price":"74.48","availability":"http://schema.org/OutOfStock"}}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="589815"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>Overall: 72"L x 36"W x 30.2"H, 159.84 lbs.</li> <li>Leg height: 28.6"H</li> <li>Between legs on end: 26.7"W</li></ul>
        </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// worldmarket.com/p/lennon-oval-graywash-wood-pedestal-dining-table-630081.html
// (2026-08-05). Exercises the `{L, D, H}` table axis case — same site, same
// "table" product type as Cailen above, but a genuinely different letter
// used for the front-to-back axis, confirming the resolver keys off which
// letters are present rather than a fixed per-retailer mapping.
function lennonTableHtml() {
  return `
    <script type="application/ld+json">
    {"@type":"ProductGroup","name":"Lennon Oval Wood Pedestal Dining Table","hasVariant":[{"@type":"Product","offers":{"@type":"Offer","priceCurrency":"USD","price":"899.99"}}]}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="630081"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>Overall: 80"L x 47.5"D x 30"H, 140 lbs.</li></ul>
        </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// worldmarket.com/p/camile-velvet-right-facing-sectional-sofa-114249.html
// (2026-08-05). Modular sectional — the depth varies with chaise position,
// rendered as a literal range `38.25"-79"D` in the same `Overall:` line.
function camileSectionalHtml() {
  return `
    <script type="application/ld+json">
    {"@type":"ProductGroup","name":"Camile Velvet Right Facing Sectional Sofa","hasVariant":[{"@type":"Product","offers":{"@type":"Offer","price":"2599.99"}}]}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="114249"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>Overall: 94.5"W x 38.25"-79"D x 35.5"H, 150 lbs.</li><li>Seat: 68.5"W x 24.75"-65"D</li></ul>
        </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// worldmarket.com/p/jenn-solid-acacia-wood-adjustable-height-dining-table-113783.html
// (2026-08-05). Two selectable overall sizes (63.5" and 84"), both also
// height-adjustable — every reading on the page is either a range or
// disagrees with another reading, so nothing here can be trusted statically.
function jennAdjustableTableHtml() {
  return `
    <script type="application/ld+json">
    {"@type":"Product","name":"Jenn Solid Acacia Wood Adjustable Height Dining Table","offers":{"@type":"Offer","price":"349.99"}}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="113783"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>63.5-inch overall: 63.5"L x 36.5"W x 30"-36"H, 99 lbs.</li><li>84-inch overall: 84"L x 38"W x 30"-36"H, 127.75 lbs.</li><li>Leg height: 28"-34"H</li></ul>
        </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// worldmarket.com/p/perry-straight-arm-upholstered-chair-105512.html
// (2026-08-05). Out of stock, so the real JSON-LD `offers` has no `price`
// field at all (only `priceCurrency: null` and `availability`) — confirms
// price is correctly omitted rather than surfaced as "$undefined".
function perryChairOutOfStockHtml() {
  return `
    <script type="application/ld+json">
    {"@type":"Product","name":"Perry Straight Arm Upholstered Chair","sku":"105512","offers":{"url":"https://www.worldmarket.com/p/perry-straight-arm-upholstered-chair-105512.html","@type":"Offer","priceCurrency":null,"availability":"http://schema.org/OutOfStock"}}
    </script>
    <div class="collapsible-xxl collapsible-transition card pdp-feature js-a-product-accordion "
        data-section-name="Dimensions"
        data-id="105512"
    >
        <div class="card-body collapsible-body pdp-feature-body text-color-t300" id="description-2">
            <ul><li>Overall: 28"W x 30"D x 35"H, 29 lbs.</li><li>Leg height: 7"H</li></ul>
        </div>
    </div>
  `;
}

describe('extractFromHtml (World Market)', () => {
  it('reads name, price (from the first variant offer) and l/d/h (W/D/H order, already inches) from a ProductGroup sofa page', () => {
    const result = extractFromHtml(grandonSofaHtml());
    expect(result).toEqual({
      name: 'Grandon Faux Mohair Tufted Bench Seat Mid Century Sofa',
      retailer: 'World Market',
      price: '$1199.99',
      item: { l: 84.25, d: 36.75, h: 34.25 },
    });
  });

  it('resolves the {L, W, H} table axis case (W means depth, not width, when L is also present)', () => {
    const result = extractFromHtml(cailenTableHtml());
    expect(result).toEqual({
      name: 'Cailen Mocha Live Edge Wood and Resin Dining Table',
      retailer: 'World Market',
      price: '$74.48',
      item: { l: 72, d: 36, h: 30.2 },
    });
  });

  it('resolves the {L, D, H} table axis case (a different real product using D instead of W for the same depth axis)', () => {
    const result = extractFromHtml(lennonTableHtml());
    expect(result).toEqual({
      name: 'Lennon Oval Wood Pedestal Dining Table',
      retailer: 'World Market',
      price: '$899.99',
      item: { l: 80, d: 47.5, h: 30 },
    });
  });

  it('returns null for a modular sectional whose depth is a range (chaise position)', () => {
    expect(extractFromHtml(camileSectionalHtml())).toBeNull();
  });

  it('returns null for a two-size, height-adjustable table (every reading is a range or disagrees)', () => {
    expect(extractFromHtml(jennAdjustableTableHtml())).toBeNull();
  });

  it('omits price when the JSON-LD offer has no price field, without failing the whole extraction', () => {
    const result = extractFromHtml(perryChairOutOfStockHtml());
    expect(result).toEqual({
      name: 'Perry Straight Arm Upholstered Chair',
      retailer: 'World Market',
      price: undefined,
      item: { l: 28, d: 30, h: 35 },
    });
  });

  it('returns null when there is no "Dimensions" accordion section at all', () => {
    const html = `
      <script type="application/ld+json">
      {"@type":"Product","name":"Mystery Chair"}
      </script>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('falls back to "Item" when the JSON-LD name field cannot be found', () => {
    const html = `
      <div data-section-name="Dimensions">
        <div class="card-body" id="description-2">
          <ul><li>Overall: 30"W x 28"D x 26"H, 20 lbs.</li></ul>
        </div>
      </div>
    `;
    expect(extractFromHtml(html)).toEqual({
      name: 'Item',
      retailer: 'World Market',
      price: undefined,
      item: { l: 30, d: 28, h: 26 },
    });
  });

  it('ignores a "Shipping Dimensions" line in the same card (no "overall" keyword) and scopes past the next accordion section', () => {
    // Same fixture as the Grandon sofa above, whose "Dimensions" card also
    // contains a real "Shipping Dimensions" line with no "overall" keyword —
    // this test just makes that scoping behavior explicit.
    const result = extractFromHtml(grandonSofaHtml());
    expect(result?.item).toEqual({ l: 84.25, d: 36.75, h: 34.25 });
  });
});
