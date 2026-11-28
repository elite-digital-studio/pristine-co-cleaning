import { createFileRoute, Link } from "@tanstack/react-router";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { QuoteSummary } from "@/components/site/QuoteSummary";
import { Minus, Plus } from "lucide-react";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { EXTRAS, FREQUENCIES, formatCAD, SERVICE_TYPES, type Extra, type Frequency, type ServiceType } from "@/lib/quote";

export const Route = createFileRoute("/quote")({
  head: () => meta("Quote calculator — Elite Clean Co. (concept)", "Build an itemized sample cleaning quote in CAD with transparent rates."),
  component: Quote,
});

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
      <span id={id} className="font-semibold">{label}</span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={id}>
        <Button variant="outline" size="icon" type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-input hover:bg-secondary disabled:opacity-40"><Minus className="h-4 w-4" /></Button>
        <output aria-live="polite" className="w-6 text-center text-lg font-semibold">{value}</output>
        <Button variant="outline" size="icon" type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-input hover:bg-secondary disabled:opacity-40"><Plus className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

const pill = "cursor-pointer rounded-xl border border-input bg-card px-4 py-3 text-sm font-medium transition has-[:checked]:border-primary has-[:checked]:bg-secondary has-[:checked]:text-primary has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring";

function Quote() {
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(1);
  const [service, setService] = useState<ServiceType>("standard");
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [extras, setExtras] = useState<Extra[]>([]);
  const input = { bedrooms, bathrooms, service, frequency, extras };

  return (
    <>
      <PageHeader eyebrow="Quote calculator" title="Your sample quote, line by line" intro="Adjust your home and service details. The estimate updates instantly using published sample CAD rates." />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <form className="space-y-8" onSubmit={(e) => e.preventDefault()} aria-label="Quote options">
          <fieldset className="space-y-3">
            <legend className="mb-3 text-lg font-semibold text-brand-deep">Home size</legend>
            <Stepper label="Bedrooms" value={bedrooms} min={1} max={8} onChange={setBedrooms} />
            <Stepper label="Bathrooms" value={bathrooms} min={1} max={6} onChange={setBathrooms} />
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">Service type</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(SERVICE_TYPES) as ServiceType[]).map((k) => (
                <label key={k} className={pill}>
                  <input type="radio" name="service" value={k} checked={service === k} onChange={() => setService(k)} className="sr-only" />
                  {SERVICE_TYPES[k].label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">Frequency</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(Object.keys(FREQUENCIES) as Frequency[]).map((k) => (
                <label key={k} className={pill}>
                  <input type="radio" name="frequency" value={k} checked={frequency === k} onChange={() => setFrequency(k)} className="sr-only" />
                  {FREQUENCIES[k].label}
                  {FREQUENCIES[k].discount > 0 && <span className="block text-xs text-muted-foreground">Save {FREQUENCIES[k].discount * 100}%</span>}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">Add-ons</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(EXTRAS) as Extra[]).map((k) => (
                <label key={k} className={`${pill} flex items-center justify-between gap-3`}>
                  <span className="flex items-center gap-3">
                    <input type="checkbox" checked={extras.includes(k)} onChange={(e) => setExtras((x) => (e.target.checked ? [...x, k] : x.filter((y) => y !== k)))} className="h-4 w-4 accent-primary" />
                    {EXTRAS[k].label}
                  </span>
                  <span className="text-muted-foreground">+{formatCAD(EXTRAS[k].price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>

        <QuoteSummary input={input}>
          <Button asChild className="mt-6 h-auto w-full rounded-full px-5 py-3 font-semibold">
            <Link to="/schedule" search={input}>Book this clean</Link>
          </Button>
        </QuoteSummary>
      </section>
    </>
  );
}
