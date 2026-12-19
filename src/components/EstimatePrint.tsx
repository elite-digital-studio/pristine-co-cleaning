import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { servicesCatalog } from '@/lib/catalog';
import { addOnOptions, calculateQuote, frequencyOptions, money, type PricingSettings, type Quote } from '@/lib/quote';

/** Only non-personal estimate choices appear on paper; nothing is sent or stored. */
export function EstimatePrint({ quote, pricing }: { quote: Quote; pricing: PricingSettings }) {
  const [printContainer] = useState(() => {
    const container = document.createElement('div');
    container.className = 'estimate-print-container';
    return container;
  });
  useEffect(() => {
    document.body.appendChild(printContainer);
    return () => { printContainer.remove(); };
  }, [printContainer]);
  const totals = calculateQuote(quote, pricing);
  const frequency = frequencyOptions.find((option) => option.key === quote.frequency)?.label;
  const commercial = quote.service === 'commercial';

  return (
    <>
      <div className="estimate-print-action">
        <button type="button" className="btn btn-navy focus-ring" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Print / Save as PDF
        </button>
        <p>Select “Save as PDF” in your browser’s print dialog. Only your estimate is included, not personal details.</p>
      </div>
      {createPortal(
        <article className="estimate-print-document" aria-label="Print-friendly cleaning estimate">
          <header>
            <h1>Pristine &amp; Co.</h1>
            <p>Cleaning estimate · Edmonton, Alberta</p>
            <p>Portfolio demo by Elite Digital Studio · Pristine &amp; Co. is a fictional business</p>
          </header>
          <h2>Your illustrative estimate</h2>
          <dl>
            <div><dt>Service</dt><dd>{servicesCatalog[quote.service].title}</dd></div>
            <div><dt>{commercial ? 'Zones / restrooms' : 'Bedrooms / bathrooms'}</dt><dd>{quote.beds} / {quote.baths}</dd></div>
            <div><dt>Frequency</dt><dd>{frequency}</dd></div>
          </dl>
          <table>
            <caption>Cleaning estimate and GST breakdown (CAD)</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Amount (CAD)</th></tr></thead>
            <tbody>
              <tr><th scope="row">Cleaning portion</th><td>{money(totals.cleaning)}</td></tr>
              {totals.discount > 0 && <tr><th scope="row">{frequency} discount (cleaning only)</th><td>−{money(totals.discount)}</td></tr>}
              {addOnOptions.filter((option) => quote[option.key]).map((option) => (
                <tr key={option.key}><th scope="row">{option.label}</th><td>{money(pricing.addOns[option.key])}</td></tr>
              ))}
              <tr><th scope="row">Pre-tax subtotal</th><td>{money(totals.pretax)}</td></tr>
              <tr><th scope="row">Alberta GST (5%)</th><td>{money(totals.gst)}</td></tr>
            </tbody>
            <tfoot><tr><th scope="row">Illustrative total including GST</th><td>{money(totals.total)} CAD</td></tr></tfoot>
          </table>
          <footer>
            <p>All prices are illustrative, not offers from a real provider. This is not an invoice or booking confirmation.</p>
            <p>No real booking or payment is made. This printout includes no personal details.</p>
            <p>A portfolio concept by Elite Digital Studio.</p>
          </footer>
        </article>,
        printContainer,
      )}
    </>
  );
}