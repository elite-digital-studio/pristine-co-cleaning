import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { QuoteSummary } from "@/components/site/QuoteSummary";
import { Stepper } from "@/components/site/Stepper";
import { ServiceAreaCheck } from "@/components/site/ServiceAreaCheck";
import { QuoteRequest } from "@/components/site/QuoteRequest";
import { Button } from "@/components/ui/button";
import {
  EXTRAS,
  FREQUENCIES,
  SERVICE_TYPES,
  calculateQuote,
  quoteSavings,
  formatCAD,
  type QuoteInput,
  type Extra,
  type Frequency,
  type ServiceType,
} from "@/lib/quote";
import { normalizeQuoteSearch, quoteSearchValidator } from "@/lib/quote-search";
export const Route = createFileRoute("/quote")({
  head: () =>
    meta(
      "Instant cleaning quote — Pristine & Co.",
      "Build your itemized home cleaning quote with recurring savings and Alberta GST included. Serving Edmonton, Sherwood Park and St. Albert.",
    ),
  validateSearch: quoteSearchValidator,
  component: Quote,
});
const pill =
  "cursor-pointer rounded-2xl border border-input bg-card px-4 py-3 text-sm font-semibold transition has-[:checked]:border-primary has-[:checked]:bg-secondary has-[:checked]:text-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring";
function Quote() {
  const search = normalizeQuoteSearch(Route.useSearch());
  const [input, setInput] = useState<QuoteInput>(search);
  const set = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) =>
    setInput((old) => ({ ...old, [key]: value }));
  const total = calculateQuote(input).total,
    savings = quoteSavings(input);
  return (
    <>
      <PageHeader
        eyebrow="Instant quote"
        title="Your clean. Your exact price."
        intro="Choose what your home needs. See every line, with GST included."
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-9">
          <form
            className="space-y-8"
            aria-label="Quote options"
            onSubmit={(e) => e.preventDefault()}
          >
            <fieldset className="space-y-3">
              <legend className="mb-3 text-lg font-bold">1. Your home</legend>
              <Stepper
                label="Bedrooms"
                value={input.bedrooms}
                max={8}
                onChange={(value) => set("bedrooms", value)}
              />
              <Stepper
                label="Bathrooms"
                value={input.bathrooms}
                max={6}
                onChange={(value) => set("bathrooms", value)}
              />
            </fieldset>
            <fieldset>
              <legend className="mb-3 text-lg font-bold">2. Service</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(SERVICE_TYPES) as ServiceType[]).map((key) => (
                  <label key={key} className={pill}>
                    <input
                      className="sr-only"
                      type="radio"
                      name="service"
                      checked={input.service === key}
                      onChange={() => set("service", key)}
                    />
                    {SERVICE_TYPES[key].label}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 text-lg font-bold">3. Frequency</legend>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(FREQUENCIES) as Frequency[]).map((key) => (
                  <label key={key} className={pill}>
                    <input
                      className="sr-only"
                      type="radio"
                      name="frequency"
                      checked={input.frequency === key}
                      onChange={() => set("frequency", key)}
                    />
                    {FREQUENCIES[key].label}
                    {FREQUENCIES[key].discount > 0 && (
                      <span className="mt-1 block text-xs">
                        {FREQUENCIES[key].discount * 100}% off
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 text-lg font-bold">4. A little extra</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(Object.keys(EXTRAS) as Extra[]).map((key) => (
                  <label key={key} className={`${pill} flex items-center justify-between gap-2`}>
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={input.extras.includes(key)}
                        onChange={(e) =>
                          set(
                            "extras",
                            e.target.checked
                              ? [...input.extras, key]
                              : input.extras.filter((extra) => extra !== key),
                          )
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      {EXTRAS[key].label}
                    </span>
                    <span className="shrink-0">+{formatCAD(EXTRAS[key].price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
          <div className="border-t border-border pt-8">
            <ServiceAreaCheck input={input} />
          </div>
          <section id="send-quote" className="scroll-mt-28 border-t border-border pt-8">
            <QuoteRequest input={input} />
          </section>
        </div>
        <QuoteSummary input={input} />
      </section>
      <div className="mobile-price-panel fixed inset-x-0 z-40 border-t border-border bg-secondary px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p aria-live="polite" className="text-2xl font-extrabold text-primary">
              {formatCAD(total)}{" "}
              <span className="text-xs font-medium text-foreground">/ visit incl. GST</span>
            </p>
            {savings > 0 && (
              <p className="text-xs font-semibold text-primary">
                You save {formatCAD(savings)} per visit
              </p>
            )}
          </div>
          <Button asChild>
            <a href="#send-quote">Send my quote</a>
          </Button>
        </div>
      </div>
    </>
  );
}
