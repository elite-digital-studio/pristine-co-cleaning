import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Sparkles, Phone, Calculator, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaqAssistant } from "@/components/site/FaqAssistant";
const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/quote", label: "Instant quote" },
  { to: "/plans", label: "Plans" },
  { to: "/faq", label: "FAQ" },
] as const;
export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-extrabold text-brand-deep">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </span>
      Pristine & Co.
    </span>
  );
}
export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:p-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div
        role="note"
        className="bg-brand-deep px-4 py-2.5 text-center text-xs leading-relaxed text-primary-foreground"
      >
        Portfolio demo by Elite Digital Studio. Pristine & Co. is not a real business; nothing is
        sent or stored.
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" aria-label="Pristine & Co. home" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Button asChild variant="ghost" className="px-3 text-sm">
                    <Link
                      to={n.to}
                      activeOptions={{ exact: true }}
                      className="data-[status=active]:bg-secondary data-[status=active]:text-primary"
                    >
                      {n.label}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
          <Button asChild variant="outline" className="hidden lg:inline-flex">
            <a href="tel:+17805550187">
              <Phone aria-hidden="true" />
              (780) 555-0187
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((old) => !old)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border p-2 md:hidden">
            {NAV.map((n) => (
              <Button key={n.to} asChild variant="ghost" className="flex justify-start">
                <Link to={n.to} onClick={() => setOpen(false)}>
                  {n.label}
                </Link>
              </Button>
            ))}
          </nav>
        )}
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <div className="border-t border-border px-4 py-5 text-center text-sm">
        Want a site like this?{" "}
        <a
          href="https://elitedigitalstudio.ca"
          className="inline-flex items-center gap-1 font-semibold text-primary"
        >
          elitedigitalstudio.ca <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <footer className="border-t border-border bg-brand-soft">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-muted-foreground">Edmonton · Sherwood Park · St. Albert</p>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a className="inline-flex items-center gap-2 font-semibold" href="tel:+17805550187">
                <Phone className="h-4 w-4" aria-hidden="true" />
                (780) 555-0187
              </a>
              <a href="mailto:hello@pristineandco.example">hello@pristineandco.example</a>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-primary">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li className="col-span-2">
                <Link to="/owner" className="font-semibold text-primary">
                  See the owner's view
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
          Portfolio demo © Elite Digital Studio. No real business, bookings or payments; nothing is
          sent or stored.
        </p>
      </footer>
      <FaqAssistant />
      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-3 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden"
      >
        <Button asChild variant="outline">
          <a href="tel:+17805550187">
            <Phone aria-hidden="true" />
            Call
          </a>
        </Button>
        <Button asChild>
          <Link to="/quote">
            <Calculator aria-hidden="true" />
            Instant quote
          </Link>
        </Button>
      </nav>
    </div>
  );
}
export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  return (
    <section className="bg-brand-soft">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm font-semibold text-primary">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</p>
      </div>
    </section>
  );
}
export function meta(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
