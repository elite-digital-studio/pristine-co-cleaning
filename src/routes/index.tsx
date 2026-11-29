import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Leaf, CalendarCheck, Calculator, ArrowRight, Sparkles, Clock } from "lucide-react";
import { meta } from "@/components/site/SiteLayout";
import { TrustSection } from "@/components/site/TrustSection";
import { calculateQuote, formatCAD, TAX_LABEL } from "@/lib/quote";
import { SERVICES } from "@/components/site/services-data";

export const Route = createFileRoute("/")({
  head: () => meta("Pristine & Co. — Premium home cleaning (concept)", "A fictional premium cleaning company with transparent sample pricing, an instant quote calculator and a scheduling demo."),
  component: Index,
});

const VALUES = [
  { icon: Calculator, title: "Transparent pricing", text: "Every line of your sample quote is shown — no hidden fees in this concept." },
  { icon: Leaf, title: "Low-impact products", text: "The brand story centres on fragrance-free, low-impact cleaning supplies." },
  { icon: ShieldCheck, title: "Clear standards", text: "A published checklist for every service tier so expectations are clear." },
  { icon: Clock, title: "Flexible visits", text: "One-time, weekly, every two weeks or monthly — with sample discounts." },
];

const homeQuote = calculateQuote({ bedrooms: 2, bathrooms: 1, service: "standard", frequency: "once", extras: [] });

function Index() {
  return (
    <>
      <section className="bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Portfolio concept · Alberta
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] text-brand-deep sm:text-6xl">
              A spotless home, <em className="text-primary">priced in plain sight.</em>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Pristine & Co. imagines premium residential cleaning with honest, itemized pricing and effortless scheduling.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/quote" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-soft transition hover:opacity-90">
                Try the quote calculator <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/services" className="inline-flex items-center justify-center rounded-full border border-input bg-card px-6 py-3 font-semibold text-brand-deep transition hover:bg-secondary">
                Explore services
              </Link>
            </div>
          </div>
          <div className="relative" aria-hidden="true">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <p className="text-sm font-semibold text-muted-foreground">Sample quote</p>
              <p className="mt-1 font-display text-4xl font-semibold text-brand-deep">{formatCAD(homeQuote.total)} <span className="text-base font-sans font-medium text-muted-foreground">CAD</span></p>
              <ul className="mt-5 space-y-2 text-sm">
                {[...homeQuote.lines.map((line) => [line.label, formatCAD(line.amount)]), ["Subtotal", formatCAD(homeQuote.subtotal)], [TAX_LABEL, formatCAD(homeQuote.tax)]].map(([a, b]) => (
                  <li key={a} className="flex justify-between border-b border-border pb-2 last:border-0"><span className="text-muted-foreground">{a}</span><span className="font-semibold">{b}</span></li>
                ))}
              </ul>
            </div>
            <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft">
              <CalendarCheck className="h-6 w-6 text-success" />
              <div><p className="text-sm font-semibold">Demo slot held</p><p className="text-xs text-muted-foreground">Nothing is actually booked</p></div>
            </div>
          </div>
        </div>
      </section>

      <TrustSection />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="values">
        <h2 id="values" className="text-3xl font-semibold text-brand-deep sm:text-4xl">Why homeowners choose Pristine & Co.</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border border-border bg-card p-6">
              <v.icon className="h-7 w-7 text-primary" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand-soft py-20" aria-labelledby="svc">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 id="svc" className="text-3xl font-semibold text-brand-deep sm:text-4xl">Three service tiers</h2>
            <Link to="/services" className="font-semibold text-primary hover:underline">See full checklists →</Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SERVICES.map((s) => (
              <div key={s.id} className="flex flex-col rounded-2xl border border-border bg-card p-6">
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.desc}</p>
                <p className="mt-6 text-sm text-muted-foreground">From <span className="font-display text-2xl font-semibold text-brand-deep">${s.from}</span> CAD, before tax</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl bg-brand-deep px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-3xl font-semibold sm:text-4xl">See how the booking flow feels</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-80">Pick a date and time in the scheduling demo. You'll get a demo confirmation — no account, no payment, and no details sent or stored.</p>
          <Link to="/schedule" search={{ service: "standard", frequency: "once", bedrooms: 2, bathrooms: 1, extras: [] }} className="mt-8 inline-flex rounded-full bg-primary-foreground px-6 py-3 font-semibold text-brand-deep transition hover:opacity-90">Open scheduling demo</Link>
        </div>
      </section>
    </>
  );
}
