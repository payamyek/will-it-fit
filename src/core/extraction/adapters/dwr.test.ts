import { extractFromHtml } from './dwr';

// Trimmed from a real page fetch of
// dwr.com/living-sofas/reid-modular-sofa/2195.html (2026-08-05). Keeps the
// real markup structure and exact substrings around the name h1, the
// General Dimensions summary list, and the price meta, with the large
// amount of unrelated page markup (nav, images, GTM data, related products)
// dropped. Plain-inch dimensions, no fractions.
function reidModularSofaHtml() {
  return `
    <div class="name-wishlist">
      <h1 class="h3 product-name">
        Reid Modular Sofa
      </h1>
    </div>
    <dl>
      <dt>
        General Dimensions
      </dt>
      <dd>
        <ul class="unstyled summary-pdp-dimensions-list">
          <li>
            32&quot; H 70&quot; W 39&quot; D
          </li>
        </ul>
      </dd>
    </dl>
    <meta itemprop="price" content="6295.00" />
    <meta itemprop="priceCurrency" content="USD" />
  `;
}

// Trimmed from a real page fetch of
// dwr.com/living-sofas/theatre-sofa/312165.html (2026-08-05) — confirms
// HTML named fraction entities (&frac12;, &frac14;) are parsed correctly.
function theatreSofaHtml() {
  return `
    <h1 class="h3 product-name">
      Theatre Sofa
    </h1>
    <ul class="unstyled summary-pdp-dimensions-list">
      <li>
        30&frac12;&quot; H 80&frac14;&quot; W 30&quot; D
      </li>
    </ul>
    <meta itemprop="price" content="6795.00" />
  `;
}

// Trimmed from a real page fetch of
// dwr.com/living-sectionals/float-sectional/2552613.html (2026-08-05) —
// confirms literal Unicode vulgar-fraction characters (⅝) AND named entity
// fractions (&frac12;) are both handled, including when mixed within the
// same dimensions string.
function floatSectionalHtml() {
  return `
    <h1 class="h3 product-name">
      Float Sectional
    </h1>
    <ul class="unstyled summary-pdp-dimensions-list">
      <li>
        27⅝&quot; H 133&frac12;&quot; W 133&frac12;&quot; D
      </li>
    </ul>
    <meta itemprop="price" content="11621.25" />
  `;
}

// Trimmed from a real page fetch of
// dwr.com/kitchen-dining-tables/earth-table-2.0/2583785.html (2026-08-05)
// — a round table. Confirms the redundant trailing "NN&quot; DIA" token
// (repeating the W/D value) doesn't get mis-parsed as a fourth "D" match —
// the dimension-token regex requires a word boundary after the axis
// letter, and "D" immediately followed by "IA" fails that boundary.
function earthRoundDiningTableHtml() {
  return `
    <h1 class="h3 product-name">
      Earth Round Dining Table
    </h1>
    <ul class="unstyled summary-pdp-dimensions-list">
      <li>
        29⅝&quot; H 59⅛&quot; W 59⅛&quot; D 59⅛&quot; DIA
      </li>
    </ul>
    <meta itemprop="price" content="3795.00" />
  `;
}

describe('extractFromHtml (Design Within Reach)', () => {
  it('reads name, price and l/d/h (already inches, whole numbers) from the General Dimensions summary', () => {
    const result = extractFromHtml(reidModularSofaHtml());
    expect(result).toEqual({
      name: 'Reid Modular Sofa',
      retailer: 'Design Within Reach',
      price: '$6295',
      item: { l: 70, d: 39, h: 32 },
    });
  });

  it('parses HTML named fraction entities (&frac12;, &frac14;)', () => {
    const result = extractFromHtml(theatreSofaHtml());
    expect(result).toEqual({
      name: 'Theatre Sofa',
      retailer: 'Design Within Reach',
      price: '$6795',
      item: { l: 80.25, d: 30, h: 30.5 },
    });
  });

  it('parses literal Unicode fraction characters mixed with named entities in the same string', () => {
    const result = extractFromHtml(floatSectionalHtml());
    expect(result).toEqual({
      name: 'Float Sectional',
      retailer: 'Design Within Reach',
      price: '$11621',
      item: { l: 133.5, d: 133.5, h: 27.625 },
    });
  });

  it('ignores the redundant trailing DIA token on round tables', () => {
    const result = extractFromHtml(earthRoundDiningTableHtml());
    expect(result).toEqual({
      name: 'Earth Round Dining Table',
      retailer: 'Design Within Reach',
      price: '$3795',
      item: { l: 59.125, d: 59.125, h: 29.625 },
    });
  });

  it('returns null when there is no product name h1', () => {
    const html = `
      <ul class="unstyled summary-pdp-dimensions-list">
        <li>32&quot; H 70&quot; W 39&quot; D</li>
      </ul>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when the dimensions list is missing', () => {
    const html = `<h1 class="h3 product-name">Mystery Chair</h1>`;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('returns null when the dimensions list is present but missing an axis', () => {
    const html = `
      <h1 class="h3 product-name">Mystery Chair</h1>
      <ul class="unstyled summary-pdp-dimensions-list">
        <li>32&quot; H 70&quot; W</li>
      </ul>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('omits price when the price meta is absent, without failing the whole extraction', () => {
    const html = `
      <h1 class="h3 product-name">Mystery Chair</h1>
      <ul class="unstyled summary-pdp-dimensions-list">
        <li>30&quot; H 28&quot; W 26&quot; D</li>
      </ul>
    `;
    expect(extractFromHtml(html)).toEqual({
      name: 'Mystery Chair',
      retailer: 'Design Within Reach',
      price: undefined,
      item: { l: 28, d: 26, h: 30 },
    });
  });
});
