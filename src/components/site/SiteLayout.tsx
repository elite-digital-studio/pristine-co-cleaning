import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Sparkles, Info, Phone, Calculator } from "lucide-react";

import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/quote", label: "Quote" },
  { to: "/schedule", label: "Schedule" },
  { to: "/faq", label: "FAQ" },
] as const;

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-semibold text-brand-deep">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground" aria-hidden="true">
        <Sparkles className="h-5 w-5" />
      </span>
      Elite Clean Co.
    </span>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <div role="note" className="bg-brand-deep px-4 py-2 text-center text-xs text-primary-foreground sm:text-sm">
        <Info className="mr-1 inline h-4 w-4 align-[-3px]" aria-hidden="true" />
        Fictional concept by Elite Digital Studio — portfolio demo only. No real bookings, payments or personal data sent or stored.
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Elite Clean Co. home" onClick={() => setOpen(false)}><Logo /></Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} activeOptions={{ exact: true }} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-primary">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Button asChild variant="ghost" className="h-auto flex-col gap-0 px-2 text-xs">
              <a href="tel:+14035550142"><span className="flex items-center gap-1"><Phone aria-hidden="true" />(403) 555-0142</span><span className="text-xs font-normal text-muted-foreground">Fictional number</span></a>
            </Button>
            <Button asChild className="hidden rounded-full lg:inline-flex"><Link to="/quote">Get a sample quote</Link></Button>
          </div>
          <Button variant="ghost" size="icon" type="button" className="rounded-lg p-2 text-foreground md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border md:hidden">
            <ul className="flex flex-col p-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} activeOptions={{ exact: true }} onClick={() => setOpen(false)} className="block rounded-lg px-4 py-3 font-medium data-[status=active]:bg-secondary data-[status=active]:text-primary">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="border-t border-border bg-brand-soft">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <Logo />
            <p className="max-w-md text-sm text-muted-foreground">
              Elite Clean Co. is a fictional cleaning brand designed by Elite Digital Studio as a portfolio concept. The phone number, reviews, trust badges and guarantee are illustrative only; there are no real staff or customers.
            </p>
            <Button asChild variant="link" className="h-auto justify-start px-0"><a href="tel:+14035550142"><Phone aria-hidden="true" />(403) 555-0142 · Fictional number</a></Button>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className="text-muted-foreground hover:text-primary">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">Concept design © Elite Digital Studio. All prices are sample CAD rates for demonstration.</p>
      </footer>
      <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-3 border-t border-border bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <Button asChild variant="outline" className="h-11 rounded-full"><a href="tel:+14035550142" aria-label="Call fictional number (403) 555-0142"><Phone aria-hidden="true" />Call</a></Button>
        <Button asChild className="h-11 rounded-full"><Link to="/quote"><Calculator aria-hidden="true" />Instant quote</Link></Button>
      </nav>
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="bg-hero">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold text-brand-deep sm:text-5xl">{title}</h1>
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
