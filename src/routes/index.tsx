import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { meta } from "@/components/site/SiteLayout";
import { TrustSection } from "@/components/site/TrustSection";
import { ServiceAreaCheck } from "@/components/site/ServiceAreaCheck";
import { PlansGrid } from "@/components/site/PlansGrid";
import { Stepper } from "@/components/site/Stepper";
import { SERVICES } from "@/components/site/services-data";
import { calculateQuote, formatCAD, type QuoteInput } from "@/lib/quote";
import homeImage from "@/assets/pristine-home.jpg";
export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "Pristine & Co. — Home cleaning in Edmonton",
      "Transparent home cleaning prices for Edmonton, Sherwood Park and St. Albert. Get your instant quote with fragrance-free supplies.",
    ),
  component: Home,
});
function Home() {
  const [bedrooms, setBedrooms] = useState(2),
    [bathrooms, setBathrooms] = useState(1);
  const input: QuoteInput = {
    bedrooms,
    bathrooms,
    service: "standard",
    frequency: "once",
    extras: [],
  };
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          src={homeImage}
          width={1536}
          height={1024}
          alt="Spotless bright living room with sage accents and a fresh white kitchen"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="hero-wash absolute inset-0 -z-10" />
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-12">
          <div className="self-center">
            <p className="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              Pristine & Co.
            </p>
            <h1 className="max-w-xl text-[32px] leading-[1.12] sm:text-5xl">
              A spotless home,
              <br />
              <span className="text-primary">priced in plain sight.</span>
            </h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-brand-deep">
              Home cleaning in Edmonton, Sherwood Park and St. Albert. Fragrance-free supplies,
              every visit.
            </p>
          </div>
          <div className="rounded-[20px] border border-border bg-card p-5 shadow-soft">
            <h2 className="text-xl">Your home. Your price.</h2>
            <div className="mt-3 space-y-1">
              <Stepper label="Bedrooms" value={bedrooms} max={8} onChange={setBedrooms} />
              <Stepper label="Bathrooms" value={bathrooms} max={6} onChange={setBathrooms} />
            </div>
            <p className="mt-3 text-sm font-semibold">Standard clean, from</p>
            <p aria-live="polite" className="mt-1 text-5xl font-extrabold text-primary">
              {formatCAD(calculateQuote(input).total)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">CAD per visit · includes GST</p>
            <Button asChild className="mt-3 w-full">
              <Link to="/quote" search={input}>
                Get my exact price <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ServiceAreaCheck input={input} />
      </div>
      <section className="border-y border-border bg-brand-soft py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl">A clean for every chapter</h2>
            <Button asChild variant="link">
              <Link to="/services">
                Explore services <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="text-xl">{service.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.desc}
                </p>
                <p className="my-5 text-sm">
                  From{" "}
                  <span className="text-2xl font-extrabold text-primary">
                    {formatCAD(service.from)}
                  </span>{" "}
                  CAD, before tax
                </p>
                <Button asChild variant="outline">
                  <Link to="/quote" search={{ service: service.id }}>
                    Get a price <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-3xl">Make clean a regular thing</h2>
        <p className="mb-7 mt-3 text-muted-foreground">
          A familiar routine, a little less on your list.
        </p>
        <PlansGrid />
      </section>
      <TrustSection />
      <section className="bg-brand-deep px-4 py-14 text-center text-primary-foreground">
        <h2 className="text-3xl">Get your price in 30 seconds</h2>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/quote">
            Get my exact price <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </>
  );
}
