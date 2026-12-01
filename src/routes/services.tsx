import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { TrustSection } from "@/components/site/TrustSection";
import { SERVICES } from "@/components/site/services-data";
import { EXTRAS, formatCAD } from "@/lib/quote";

export const Route = createFileRoute("/services")({
  head: () =>
    meta(
      "Cleaning services — Pristine & Co.",
      "Standard, deep and move-in/move-out cleaning tiers with published checklists and transparent CAD prices.",
    ),
  component: Services,
});

function Services() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Clear tiers, published checklists"
        intro="Each tier builds on the last. Starting prices are CAD rates for a 1-bedroom, 1-bathroom home, before tax."
      />
      <TrustSection compact />
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-3">
        {SERVICES.map((s, i) => (
          <article
            key={s.id}
            className={`flex flex-col rounded-2xl border bg-card p-7 ${i === 1 ? "border-primary shadow-soft" : "border-border"}`}
          >
            {i === 1 && (
              <span className="mb-3 self-start rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                Most detailed per visit
              </span>
            )}
            <h2 className="text-2xl font-semibold text-brand-deep">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            <p className="mt-5">
              From <span className="font-display text-3xl font-semibold">${s.from}</span>{" "}
              <span className="text-sm text-muted-foreground">CAD, before tax</span>
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {s.items.map((it) => (
                <li key={it} className="flex gap-2 text-sm">
                  <Check className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                  {it}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link to="/quote" search={{ service: s.id }}>
                Estimate this service
              </Link>
            </Button>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h2 className="text-2xl font-semibold text-brand-deep">Add-ons</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Object.values(EXTRAS).map((e) => (
            <li key={e.label} className="rounded-xl border border-border bg-card p-4">
              <p className="font-semibold">{e.label}</p>
              <p className="text-sm text-muted-foreground">{formatCAD(e.price)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
