import type { ReactNode } from "react";
import {
  calculateQuote,
  formatCAD,
  FREQUENCIES,
  quoteSavings,
  TAX_LABEL,
  type QuoteInput,
} from "@/lib/quote";

export function QuoteSummary({ input, children }: { input: QuoteInput; children?: ReactNode }) {
  const quote = calculateQuote(input);
  return (
    <aside aria-label="Quote summary" className="lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-[20px] border border-border bg-card p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-brand-deep">Estimate summary</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {FREQUENCIES[input.frequency].label} · {input.bedrooms} bed / {input.bathrooms} bath
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {quote.lines.map((line) => (
            <li key={line.label} className="flex justify-between gap-4">
              <span className="text-muted-foreground">{line.label}</span>
              <span className={`shrink-0 font-semibold ${line.amount < 0 ? "text-success" : ""}`}>
                {formatCAD(line.amount)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold">{formatCAD(quote.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>{TAX_LABEL}</span>
            <span className="font-semibold">{formatCAD(quote.tax)}</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-4">
          <span className="font-semibold">Per-visit total</span>
          <span
            data-testid="quote-total"
            aria-live="polite"
            className="font-display text-4xl font-extrabold text-primary"
          >
            {formatCAD(quote.total)}
          </span>
        </div>
        <p className="mt-1 text-right text-xs text-muted-foreground">
          per visit · CAD · includes GST
        </p>
        {children}
        {quoteSavings(input) > 0 && (
          <p className="mt-4 font-semibold text-primary">
            You save {formatCAD(quoteSavings(input))} per visit
          </p>
        )}
      </div>
    </aside>
  );
}
