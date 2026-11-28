import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuoteSummary } from "@/components/site/QuoteSummary";
import { normalizeQuoteSearch, scheduleSearchValidator, schedulingSchema } from "@/lib/schedule";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { calculateQuote, formatCAD, SERVICE_TYPES, type ServiceType } from "@/lib/quote";

export const Route = createFileRoute("/schedule")({
  head: () => meta("Scheduling demo — Elite Clean Co. (concept)", "Try a demo booking flow: pick a service, date and time. Nothing is booked and no details are sent or stored."),
  validateSearch: scheduleSearchValidator,
  component: Schedule,
});

const TIMES = ["8:00 AM", "10:30 AM", "1:00 PM", "3:30 PM"] as const;

type Details = { name: string; phone: string; address: string; postalCode: string };
const EMPTY_DETAILS: Details = { name: "", phone: "", address: "", postalCode: "" };
type Errors = Partial<Record<"service" | "date" | "time" | "notes" | "ack" | keyof Details, string>>;
const DETAIL_FIELDS = [
  { key: "name", label: "Name", type: "text", placeholder: "Demo Guest" },
  { key: "phone", label: "Phone", type: "tel", placeholder: "(403) 555-0142" },
  { key: "address", label: "Address", type: "text", placeholder: "123 Example Street" },
  { key: "postalCode", label: "Postal code", type: "text", placeholder: "T2P 1J9" },
] as const;

interface Day { iso: string; weekday: string; label: string }

function nextDays(): Day[] {
  const out: Day[] = [];
  const d = new Date();
  while (out.length < 10) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    out.push({
      iso: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString("en-CA", { weekday: "short" }),
      label: d.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
    });
  }
  return out;
}

const pill = "cursor-pointer rounded-xl border border-input bg-card px-3 py-3 text-center text-sm font-medium transition has-[:checked]:border-primary has-[:checked]:bg-secondary has-[:checked]:text-primary has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring";

function Schedule() {
  const search = Route.useSearch();
  const selectedQuote = normalizeQuoteSearch(search);
  const [days, setDays] = useState<Day[]>([]);
  const [service, setService] = useState<ServiceType>(selectedQuote.service);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [details, setDetails] = useState<Details>({ ...EMPTY_DETAILS });
  const quoteInput = { ...selectedQuote, service };
  const quote = calculateQuote(quoteInput);
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<{ ref: string; day: Day } | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => setDays(nextDays()), []);
  useEffect(() => { setService(normalizeQuoteSearch(search).service); }, [search]);
  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = schedulingSchema.safeParse({ service, date, time, notes, ack, ...details });
    if (!r.success) {
      const errs: Errors = {};
      for (const issue of r.error.issues) {
        const k = issue.path[0] as keyof Errors;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setErrors({});
    const day = days.find((d) => d.iso === date);
    if (!day) return;
    setDetails({ ...EMPTY_DETAILS });
    setNotes("");
    setDone({ ref: `DEMO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, day });
  }

  function reset() {
    setService(selectedQuote.service); setDate(""); setTime(""); setNotes(""); setDetails({ ...EMPTY_DETAILS }); setAck(false); setErrors({}); setDone(null);
  }

  if (done && service) {
    return (
      <>
        <PageHeader eyebrow="Scheduling demo" title="Demo confirmation" intro="This is what a confirmation could look like. Nothing was booked." />
        <section className="mx-auto max-w-xl px-4 py-16 sm:px-6">
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft" role="status">
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" aria-hidden="true" />
            <h2 ref={doneRef} tabIndex={-1} className="mt-4 text-2xl font-semibold text-brand-deep outline-hidden">Your demo visit is “confirmed”</h2>
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-sm">
              <dt className="text-muted-foreground">Reference</dt><dd className="font-semibold">{done.ref}</dd>
              <dt className="text-muted-foreground">Service</dt><dd className="font-semibold">{SERVICE_TYPES[service].label}</dd>
              <dt className="text-muted-foreground">When</dt><dd className="font-semibold">{done.day.weekday}, {done.day.label} at {time}</dd>
              <dt className="text-muted-foreground">Quoted total</dt><dd data-testid="confirmation-total" className="font-semibold">{formatCAD(quote.total)} CAD</dd>
            </dl>
            <p className="mt-6 rounded-xl bg-secondary p-3 text-xs text-secondary-foreground">Fictional demo by Elite Digital Studio. No booking, payment or data was sent or stored.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button type="button" onClick={reset} className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground hover:opacity-90">Start another demo</Button>
              <Link to="/" className="rounded-full border border-input px-5 py-2.5 font-semibold hover:bg-secondary">Back to home</Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const errList = Object.entries(errors);
  return (
    <>
      <PageHeader eyebrow="Scheduling demo" title="Pick a time that suits you" intro="Try a visit with made-up details. Nothing is booked, charged, sent or stored." />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="order-first lg:order-last lg:sticky lg:top-24 lg:self-start"><QuoteSummary input={quoteInput} /></div>
        <form noValidate onSubmit={submit} className="space-y-8" aria-label="Scheduling demo">
          {errList.length > 0 && (
            <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-destructive bg-card p-4 text-sm text-destructive">
              <p className="flex items-center gap-2 font-semibold"><AlertCircle className="h-4 w-4" aria-hidden="true" />Please fix {errList.length} item{errList.length > 1 ? "s" : ""}:</p>
              <ul className="mt-2 list-disc pl-6">{errList.map(([k, m]) => <li key={k}>{m}</li>)}</ul>
            </div>
          )}
          <fieldset aria-describedby={errors.service ? "e-service" : undefined}>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">1. Service</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(SERVICE_TYPES) as ServiceType[]).map((k) => (
                <label key={k} className={pill}><input type="radio" name="service" checked={service === k} onChange={() => setService(k)} className="sr-only" />{SERVICE_TYPES[k].label}</label>
              ))}
            </div>
            {errors.service && <p id="e-service" className="mt-2 text-sm text-destructive">{errors.service}</p>}
          </fieldset>
          <fieldset aria-describedby={errors.date ? "e-date" : undefined}>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">2. Date <span className="text-sm font-normal text-muted-foreground">(Monday–Saturday)</span></legend>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {days.map((d) => (
                <label key={d.iso} className={pill}>
                  <input type="radio" name="date" value={d.iso} checked={date === d.iso} onChange={() => setDate(d.iso)} className="sr-only" />
                  <span className="block text-xs text-muted-foreground">{d.weekday}</span>{d.label}
                </label>
              ))}
            </div>
            {errors.date && <p id="e-date" className="mt-2 text-sm text-destructive">{errors.date}</p>}
          </fieldset>
          <fieldset aria-describedby={errors.time ? "e-time" : undefined}>
            <legend className="mb-3 text-lg font-semibold text-brand-deep">3. Arrival time</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TIMES.map((t) => (
                <label key={t} className={pill}><input type="radio" name="time" value={t} checked={time === t} onChange={() => setTime(t)} className="sr-only" />{t}</label>
              ))}
            </div>
            {errors.time && <p id="e-time" className="mt-2 text-sm text-destructive">{errors.time}</p>}
          </fieldset>
          <div>
            <label htmlFor="notes" className="mb-2 block text-lg font-semibold text-brand-deep">4. Notes for the team <span className="text-sm font-normal text-muted-foreground">(optional)</span></label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={250} rows={3} aria-invalid={!!errors.notes} aria-describedby={errors.notes ? "notes-hint e-notes" : "notes-hint"} placeholder="e.g. Focus on the kitchen" className="w-full rounded-xl border border-input bg-card p-3 text-sm focus:outline-hidden focus:ring-3 focus:ring-ring" />
            <p id="notes-hint" className="mt-1 text-xs text-muted-foreground">Please don't enter personal details. {notes.length}/200</p>
            {errors.notes && <p id="e-notes" className="mt-1 text-sm text-destructive">{errors.notes}</p>}
          </div>
          <fieldset aria-describedby="details-note">
            <legend className="mb-3 text-lg font-semibold text-brand-deep">5. Your details</legend>
            <p id="details-note" className="mb-4 rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">Use made-up details. In this demo, details are never sent or stored; they stay only in temporary page state and clear on confirmation or reset.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {DETAIL_FIELDS.map(({ key, label, type, placeholder }) => <div key={key}>
                <label htmlFor={`details-${key}`} className="mb-2 block text-sm font-semibold">{label}</label>
                <Input id={`details-${key}`} type={type} autoComplete="off" required value={details[key]} placeholder={placeholder} onChange={(event) => setDetails((current) => ({ ...current, [key]: event.target.value }))} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `e-${key} details-note` : "details-note"} />
                {errors[key] && <p id={`e-${key}`} className="mt-1 text-sm text-destructive">{errors[key]}</p>}
              </div>)}
            </div>
          </fieldset>
          <div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} aria-invalid={!!errors.ack} aria-describedby={errors.ack ? "e-ack" : undefined} className="mt-0.5 h-4 w-4 accent-primary" />
              I understand this is a fictional demo and nothing will be booked or charged.
            </label>
            {errors.ack && <p id="e-ack" className="mt-1 text-sm text-destructive">{errors.ack}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
          <Button type="submit" className="w-full rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft hover:opacity-90 sm:w-auto">Confirm demo visit</Button>
          <Button type="button" variant="outline" onClick={reset} className="h-auto rounded-full px-6 py-3">Reset demo</Button>
          </div>
        </form>
      </section>
    </>
  );
}
