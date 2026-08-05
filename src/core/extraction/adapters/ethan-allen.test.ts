import { extractFromHtml } from './ethan-allen';

// Trimmed from a real page fetch of
// ethanallen.com/en_US/shop-furniture-living-room-sofas-fabric/oxford-sofa/oxfordsofa.html
// (2026-08-04). Keeps the real markup structure and exact substrings around
// the name h1, the price microdata, and the `class="dimension"` div, with
// the large amount of unrelated page markup in between dropped.
function oxfordSofaHtml() {
  return `
    <div id="pdpMain" class="row full-screen-max pdp-main" itemscope itemtype="http://schema.org/Product">
      <h1 class="product-name product-name-non-mobile" itemprop="name">Oxford Sofa 88&quot;</h1>
      <div itemprop="brand" itemtype="http://schema.org/Brand" itemscope class='visually-hidden'>
        <meta itemprop="name" content="ETHAN ALLEN" />
      </div>
      <div class="price-value" itemprop="offers" itemscope itemtype="http://schema.org/Offer" style="display:none;">
        <meta itemprop="url" content="https://www.ethanallen.com/en_US/shop-furniture-living-room-sofas-fabric/oxford-sofa-88%22/202273.html"/>
        <meta itemprop="availability" content="https://schema.org/InStock"/>
        <meta itemprop="priceCurrency" content="USD" />
        <span itemprop="price">3280.00</span>
      </div>
      <div class='dimNumLine'>
        <div class="product-dimensions-non-mobile">
          <div class="dimension">
            88&quot; w x 39&quot; d x 36&quot; h
          </div>
        </div>
      </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// ethanallen.com/en_US/shop-furniture-dining-room-tables/andie-dining-table/196003.html
// (2026-08-04) — confirms decimal widths (81.25") parse correctly.
function andieDiningTableHtml() {
  return `
    <h1 class="product-name product-name-non-mobile" itemprop="name">Andie Dining Table</h1>
    <div class="price-value" itemprop="offers" itemscope itemtype="http://schema.org/Offer" style="display:none;">
      <meta itemprop="priceCurrency" content="USD" />
      <span itemprop="price">4160.00</span>
    </div>
    <div class="product-dimensions-non-mobile">
      <div class="dimension">
        81.25&quot; w x 44&quot; d x 30&quot; h
      </div>
    </div>
  `;
}

describe('extractFromHtml (Ethan Allen)', () => {
  it('reads name, price and l/d/h (already inches) from the microdata + dimension div', () => {
    const result = extractFromHtml(oxfordSofaHtml());
    expect(result).toEqual({
      name: 'Oxford Sofa 88"',
      retailer: 'Ethan Allen',
      price: '$3280',
      item: { l: 88, d: 39, h: 36 },
    });
  });

  it('reads a second real fixture (dining table) correctly, including a decimal dimension', () => {
    const result = extractFromHtml(andieDiningTableHtml());
    expect(result).toEqual({
      name: 'Andie Dining Table',
      retailer: 'Ethan Allen',
      price: '$4160',
      item: { l: 81.25, d: 44, h: 30 },
    });
  });

  it('returns null when there is no product name h1', () => {
    const html = `
      <div class="dimension">88&quot; w x 39&quot; d x 36&quot; h</div>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when the dimension div is missing', () => {
    const html = `<h1 class="product-name product-name-non-mobile" itemprop="name">Mystery Chair</h1>`;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('omits price when the price element is absent, without failing the whole extraction', () => {
    const html = `
      <h1 class="product-name product-name-non-mobile" itemprop="name">Mystery Chair</h1>
      <div class="dimension">30&quot; w x 28&quot; d x 26&quot; h</div>
    `;
    expect(extractFromHtml(html)).toEqual({
      name: 'Mystery Chair',
      retailer: 'Ethan Allen',
      price: undefined,
      item: { l: 30, d: 28, h: 26 },
    });
  });
});
