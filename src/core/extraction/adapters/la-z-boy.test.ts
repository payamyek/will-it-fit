import { extractFromHtml } from './la-z-boy';

// Trimmed from a real page fetch of
// la-z-boy.com/p/living-room/recliners/rocking-recliners/reed-rocking-recliner/R-010704
// (2026-08-04). Keeps the real markup structure and exact substrings around
// the name/price microdata and the dimensions <dl>, with the large amount of
// unrelated page markup in between dropped — fine, since the extractor scans
// the whole document rather than relying on fixed offsets.
function reedReclinerHtml() {
  return `
    <div itemscope itemtype="http://schema.org/Product">
      <div class="product-title-row">
        <meta itemprop="sku" content="010704" />
        <div itemprop="brand" itemscope itemtype="https://schema.org/Brand">
          <meta itemprop="name" content="La-Z-Boy" />
        </div>
        <div class="prod-name-favorite-icon">
          <h1 class="product-name" itemprop="name" content="Reed Rocking Recliner">
            Reed Rocking Recliner
          </h1>
        </div>
        <div class="product-price-row " itemprop="offers" itemscope itemtype="http://schema.org/Offer">
          <meta itemprop="priceCurrency" content="USD" />
          <meta itemprop="price" content="1099.0" />
          <meta itemprop="itemCondition" content="https://schema.org/NewCondition" />
        </div>
      </div>
    </div>
    <div class="section-content two-column-flow">
      <div class="flow-section break-inside">
        <dl>
          <div>
            <dt title="Overall Dimensions (in.)">Overall Dimensions (in.)</dt>
            <dd title="36W x 37.5D x 40.5H">36W x 37.5D x 40.5H</dd>
          </div>
          <div>
            <dt title="Arm Height">Arm Height</dt>
            <dd title="23.5 in.">23.5 in.</dd>
          </div>
          <div>
            <dt title="Fully Extended">Fully Extended</dt>
            <dd title="66 in.">66 in.</dd>
          </div>
          <div>
            <dt title="Weight">Weight</dt>
            <dd title="70 lb.">70 lb.</dd>
          </div>
          <div>
            <dt title="Body Width">Body Width</dt>
            <dd title="36 in.">36 in.</dd>
          </div>
          <div>
            <dt title="Body Depth">Body Depth</dt>
            <dd title="37.5 in.">37.5 in.</dd>
          </div>
          <div>
            <dt title="Body Height">Body Height</dt>
            <dd title="40.5 in.">40.5 in.</dd>
          </div>
        </dl>
      </div>
    </div>
  `;
}

// Trimmed from a real page fetch of
// la-z-boy.com/p/living-room-sofas-stationary-sofas/kennedy-sofa/_/R-610593
// (2026-08-04).
function kennedySofaHtml() {
  return `
    <h1 class="product-name" itemprop="name" content="Kennedy Sofa">
      Kennedy Sofa
    </h1>
    <div class="product-price-row " itemprop="offers" itemscope itemtype="http://schema.org/Offer">
      <meta itemprop="priceCurrency" content="USD" />
      <meta itemprop="price" content="2299.0" />
    </div>
    <dl>
      <div>
        <dt title="Overall Dimensions (in.)">Overall Dimensions (in.)</dt>
        <dd title="77W x 38D x 39H">77W x 38D x 39H</dd>
      </div>
      <div>
        <dt title="Arm Height">Arm Height</dt>
        <dd title="26 in.">26 in.</dd>
      </div>
      <div>
        <dt title="Weight">Weight</dt>
        <dd title="125 lb.">125 lb.</dd>
      </div>
      <div>
        <dt title="Body Width">Body Width</dt>
        <dd title="77 in.">77 in.</dd>
      </div>
      <div>
        <dt title="Body Depth">Body Depth</dt>
        <dd title="38 in.">38 in.</dd>
      </div>
      <div>
        <dt title="Body Height">Body Height</dt>
        <dd title="39 in.">39 in.</dd>
      </div>
    </dl>
  `;
}

describe('extractFromHtml (La-Z-Boy)', () => {
  it('reads name, price and l/d/h (already inches) from the rendered spec list (recliner fixture)', () => {
    const result = extractFromHtml(reedReclinerHtml());
    expect(result).toEqual({
      name: 'Reed Rocking Recliner',
      retailer: 'La-Z-Boy',
      price: '$1099',
      item: { l: 36, d: 37.5, h: 40.5 },
    });
  });

  it('reads a second real fixture (sofa) correctly, ignoring "Fully Extended"/"Arm Height"/"Weight"', () => {
    const result = extractFromHtml(kennedySofaHtml());
    expect(result).toEqual({
      name: 'Kennedy Sofa',
      retailer: 'La-Z-Boy',
      price: '$2299',
      item: { l: 77, d: 38, h: 39 },
    });
  });

  it('returns null when there is no product name h1', () => {
    const html = `
      <dl>
        <div><dt title="Body Width">Body Width</dt><dd title="36 in.">36 in.</dd></div>
        <div><dt title="Body Depth">Body Depth</dt><dd title="37.5 in.">37.5 in.</dd></div>
        <div><dt title="Body Height">Body Height</dt><dd title="40.5 in.">40.5 in.</dd></div>
      </dl>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when a dimension is missing from the spec list', () => {
    const html = `
      <h1 class="product-name" itemprop="name" content="Mystery Chair">Mystery Chair</h1>
      <dl>
        <div><dt title="Body Width">Body Width</dt><dd title="36 in.">36 in.</dd></div>
        <div><dt title="Body Depth">Body Depth</dt><dd title="37.5 in.">37.5 in.</dd></div>
      </dl>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('omits price when the price meta tag is absent, without failing the whole extraction', () => {
    const html = `
      <h1 class="product-name" itemprop="name" content="Mystery Chair">Mystery Chair</h1>
      <dl>
        <div><dt title="Body Width">Body Width</dt><dd title="36 in.">36 in.</dd></div>
        <div><dt title="Body Depth">Body Depth</dt><dd title="37.5 in.">37.5 in.</dd></div>
        <div><dt title="Body Height">Body Height</dt><dd title="40.5 in.">40.5 in.</dd></div>
      </dl>
    `;
    expect(extractFromHtml(html)).toEqual({
      name: 'Mystery Chair',
      retailer: 'La-Z-Boy',
      price: undefined,
      item: { l: 36, d: 37.5, h: 40.5 },
    });
  });
});
