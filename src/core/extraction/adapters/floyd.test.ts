import { extractFromHtml } from './floyd';

// Trimmed from a real page fetch of floydhome.com/products/the-sofa-2-0
// (2026-08-05). The Sofa 2.0 is a fixed-size product — only fabric colour
// varies — so both "Dimensions" accordion blocks on the page (one gated to
// the base bundle, one to the with-ottoman bundle) report the identical
// `86"W x 34"D x 32"H` overall line. The with-ottoman block also mentions a
// second, larger "Overall (with Ottoman attached)" figure — real markup,
// kept here to confirm the parser skips that qualified line rather than
// treating it as a third disagreeing "Overall" reading. Price is "0.0" in
// the real JSON-LD (Made to Order — priced via a separate configurator), so
// the expected result omits it.
function sofa20Html() {
  return `
    <script type="application/ld+json">
    {
      "@context": "http://schema.org/",
      "@type": "Product",
      "name": "The Sofa 2.0",
      "url": "https://floydhome.com/products/the-sofa-2-0",
      "offers": [
        {
          "@type" : "Offer",
          "availability" : "http://schema.org/InStock",
          "price" : "0.0",
          "priceCurrency" : "USD"
        }
      ]
    }
    </script>
    <product-details-accordion class="accordion__item">
      <div class="accordion__item__content js-details">
        <summary class="accordion__head js-accordion-toggle__details" tabindex="0">
          <h4 class="accordion__title">Dimensions</h4>
        </summary>
        <div class="accordion__body js-accordion-content__details" tabindex="-1">
          <p dir="ltr" id="isPasted"><strong>Overall:</strong> 86&quot;W x 34&quot;D x 32&quot;H<br><strong>Seat Height:</strong> 17.5&quot;<br><strong>Seat Depth:</strong> 34&quot;<br><strong>Clearance:</strong> ~7.25&quot;H<br><br></p>
        </div>
      </div>
    </product-details-accordion>
    <product-details-accordion class="accordion__item">
      <div class="accordion__item__content js-details">
        <summary class="accordion__head js-accordion-toggle__details" tabindex="0">
          <h4 class="accordion__title">Dimensions</h4>
        </summary>
        <div class="accordion__body js-accordion-content__details" tabindex="-1">
          <p dir="ltr" id="isPasted"><strong>Overall:</strong> 86&quot;W x 34&quot;D x 32&quot;H<br><strong id="isPasted">Seat Depth:</strong> 34&quot;<br><strong id="isPasted">Seat Height:</strong> 17.5&quot;<br><strong>Clearance:</strong> ~7.25&quot;H<br><br><strong>Overall (with Ottoman attached):</strong> 86&quot;W x 62.8&quot;D x 32&quot;H<br><strong>Ottoman:</strong> 26.8&quot;W x 29.4&quot;D x 17.3&quot;H<br></p>
        </div>
      </div>
    </product-details-accordion>
  `;
}

// Trimmed from a real page fetch of floydhome.com/products/the-floyd-leg-16
// (2026-08-05). Single fixed-size accessory, one "Dimensions" block, a real
// non-zero price ($179) — exercises the plain `"` inch mark (as opposed to
// the sofa's `&quot;`) and confirms price is surfaced when it's a real
// figure rather than the Made-to-Order placeholder "0.0".
function floydLegHtml() {
  return `
    <script type="application/ld+json">
    {
      "@context": "http://schema.org/",
      "@type": "Product",
      "name": "The Floyd Leg",
      "url": "https://floydhome.com/products/the-floyd-leg-16",
      "offers": [
        {
          "@type" : "Offer",
          "availability" : "http://schema.org/InStock",
          "price" : "179.0",
          "priceCurrency" : "USD"
        }
      ]
    }
    </script>
    <product-details-accordion class="accordion__item">
      <div class="accordion__item__content js-details">
        <summary class="accordion__head js-accordion-toggle__details" tabindex="0">
          <h4 class="accordion__title">Dimensions</h4>
        </summary>
        <div class="accordion__body js-accordion-content__details" tabindex="-1">
          <p dir="ltr" id="isPasted"><strong>Overall</strong> 2" W x 2" D x 16" H</p>
        </div>
      </div>
    </product-details-accordion>
  `;
}

// Trimmed from a real page fetch of
// floydhome.com/products/the-pop-bedside-table (2026-08-05). This product
// has an "Integrated Light" option that changes the overall height: the two
// "Dimensions" blocks on the page — each gated to one option value — report
// 10"H ("No Light") and 14"H ("Integrated Light") respectively. Real markup,
// confirming the parser refuses to guess between them.
function popBedsideTableHtml() {
  return `
    <script type="application/ld+json">
    {
      "@context": "http://schema.org/",
      "@type": "Product",
      "name": "The Pop Bedside Table",
      "url": "https://floydhome.com/products/the-pop-bedside-table",
      "offers": [
        {
          "@type" : "Offer",
          "availability" : "http://schema.org/InStock",
          "price" : "245.0",
          "priceCurrency" : "USD"
        }
      ]
    }
    </script>
    <product-details-accordion class="accordion__item">
      <div class="accordion__item__content js-details">
        <summary class="accordion__head js-accordion-toggle__details" tabindex="0">
          <h4 class="accordion__title">Dimensions</h4>
        </summary>
        <div class="accordion__body js-accordion-content__details" tabindex="-1">
          <p data-pasted="true"><strong>Overall:</strong> 15&quot; W x 15&quot; L x 10&quot; H<br>Installed with Floyd Bed Frame will be 16&quot; wider with a Pop Table</p>
        </div>
      </div>
    </product-details-accordion>
    <product-details-accordion class="accordion__item">
      <div class="accordion__item__content js-details">
        <summary class="accordion__head js-accordion-toggle__details" tabindex="0">
          <h4 class="accordion__title">Dimensions</h4>
        </summary>
        <div class="accordion__body js-accordion-content__details" tabindex="-1">
          <p data-pasted="true"><strong>Overall:</strong> 15&quot; W x 15&quot; L x 14&quot; H<br>Installed with Floyd Bed Frame will be 16&quot; wider with a Pop Table</p>
        </div>
      </div>
    </product-details-accordion>
  `;
}

describe('extractFromHtml (Floyd)', () => {
  it('reads l/d/h (already inches) from agreeing "Overall" blocks, skipping the qualified ottoman line, and omits the Made-to-Order $0 price', () => {
    const result = extractFromHtml(sofa20Html());
    expect(result).toEqual({
      name: 'The Sofa 2.0',
      retailer: 'Floyd',
      price: undefined,
      item: { l: 86, d: 34, h: 32 },
    });
  });

  it('reads a single-block fixture with a real price and plain-quote inch marks', () => {
    const result = extractFromHtml(floydLegHtml());
    expect(result).toEqual({
      name: 'The Floyd Leg',
      retailer: 'Floyd',
      price: '$179',
      item: { l: 2, d: 2, h: 16 },
    });
  });

  it('returns null when "Overall" blocks disagree (option-dependent size it cannot resolve statically)', () => {
    expect(extractFromHtml(popBedsideTableHtml())).toBeNull();
  });

  it('returns null when there is no "Dimensions" accordion at all', () => {
    const html = `
      <script type="application/ld+json">
      { "@type": "Product", "name": "Mystery Item", "url": "https://floydhome.com/products/mystery" }
      </script>
    `;
    expect(extractFromHtml(html)).toBeNull();
  });

  it('falls back to "Item" when the JSON-LD name field cannot be found', () => {
    const html = `
      <p><strong>Overall</strong> 2" W x 2" D x 16" H</p>
    `;
    const result = extractFromHtml(html);
    expect(result).toEqual({
      name: 'Item',
      retailer: 'Floyd',
      price: undefined,
      item: { l: 2, d: 2, h: 16 },
    });
  });
});
