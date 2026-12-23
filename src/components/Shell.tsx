import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, Menu, X } from 'lucide-react';

export function BrandLeaves({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 36 26"
      fill="none"
      aria-hidden="true"
      className="brand-leaves"
    >
      <path d="M18 24C18 14.5 11.5 7 3 6c1.5 8.5 7 15.5 15 18Z" fill="#d4b270" />
      <path d="M18 24c0-10.5 7.5-18.5 16-20-1.5 9.5-7 17-16 20Z" fill="#efd8a4" />
    </svg>
  );
}

export function Meta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = `${title} | Pristine & Co.`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', `${title} | Pristine & Co.`);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
    const tw = document.querySelector('meta[name="twitter:title"]');
    if (tw) tw.setAttribute('content', `${title} | Pristine & Co.`);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', description);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', window.location.origin + window.location.pathname);
  }, [title, description]);
  return null;
}

export function PageTitle({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return (
    <section className="subpage-banner">
      <div className="page-wrap page-title">
        <p className="eyebrow eyebrow-gold">{kicker}</p>
        <h1 className="serif">{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}

export const sessionNotice =
  'Use fictional details only. Booking and inquiry details stay in this tab’s session storage and are not sent to a business or server. Reset Demo Data in Owner Demo clears your entries. Closing the tab normally ends the session, but browser restore may retain it.';

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const nav = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/book', label: 'Book' },
    { href: '/faq', label: 'FAQ' },
    { href: '/owner-preview', label: 'See the owner view' },
  ];

  useEffect(() => {
    setOpen(false);
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location]);

  useEffect(() => {
    if (!open) return;
    document.querySelector<HTMLElement>('#main-navigation a')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        document.querySelector<HTMLButtonElement>('.site-header .menu-toggle')?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <aside className="concept-bar" role="note" data-testid="concept-disclosure">
          Portfolio demo by Elite Digital Studio · Pristine &amp; Co. is a fictional business
        </aside>
        <div className="page-wrap header-row">
          <Link href="/" className="brand focus-ring" onClick={() => setOpen(false)} data-testid="link-brand-home">
            <BrandLeaves size={28} />
            <span className="brand-stack">
              <span className="brand-wordmark serif">
                Pristine <i>&amp;</i> Co.
              </span>
              <span className="brand-sub">Cleaning Services</span>
            </span>
          </Link>
          <nav id="main-navigation" className={`desktop-nav ${open ? 'mobile-open' : ''}`} aria-label="Main navigation">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`nav-link focus-ring ${location === n.href ? 'active' : ''}`}
                onClick={() => setOpen(false)}
                data-testid={`nav-${n.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Link
              href="/quote"
              className="btn btn-gold nav-cta focus-ring"
              onClick={() => setOpen(false)}
              data-testid="nav-quote-cta"
            >
              Get a Quote <ArrowRight size={15} />
            </Link>
          <button
            type="button"
            className="menu-toggle focus-ring"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-controls="main-navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            data-testid="mobile-menu-toggle"
          >
            {open ? <X /> : <Menu />}
          </button>
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="footer">
        <div className="page-wrap footer-top">
          <div>
            <Link href="/" className="brand footer-brand focus-ring">
              <BrandLeaves size={26} />
              <span className="brand-stack">
                <span className="brand-wordmark serif">
                  Pristine <i>&amp;</i> Co.
                </span>
                <span className="brand-sub">Cleaning Services</span>
              </span>
            </Link>
            <p className="footer-copy">
              A fictional Edmonton, Alberta residential and commercial cleaning concept with clear illustrative pricing.
            </p>
          </div>
          <div className="footer-links">
            <Link href="/services" className="focus-ring">
              Services
            </Link>
            <Link href="/book" className="focus-ring">
              Book a cleaning
            </Link>
            <Link href="/quote" className="focus-ring">
              Illustrative quote
            </Link>
            <Link href="/faq" className="focus-ring">
              FAQ
            </Link>
            <Link href="/owner-preview" className="focus-ring" data-testid="footer-owner-preview">
              See the owner view
            </Link>
          </div>
          <div className="footer-credit">
            <span>
              A portfolio concept by{' '}
              <a
                href="https://elitedigitalstudio.ca"
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring"
                data-testid="link-eds-attribution"
              >
                Elite Digital Studio
              </a>
            </span>
          </div>
        </div>
        <div className="page-wrap footer-bottom">
          <span>© Pristine &amp; Co. — fictional Edmonton portfolio concept</span>
          <span>{sessionNotice}</span>
        </div>
      </footer>
    </>
  );
}
