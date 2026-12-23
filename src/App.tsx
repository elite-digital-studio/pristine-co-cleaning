import { useEdmonton } from '@/lib/use-edmonton';
import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Route, Switch, Link, useLocation, useSearch, Router as WouterRouter } from 'wouter';
import { ArrowDown, ArrowRight, Check, ChevronDown, Minus, Plus, Sparkles } from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { EstimatePrint } from '@/components/EstimatePrint';
import { sessionNotice, Meta, PageTitle, Shell } from '@/components/Shell';
import { Book } from '@/pages/Book';
import { Home } from '@/pages/Home';
import { todayIso } from '@/lib/booking-store';
import { serviceOrder, servicesCatalog } from '@/lib/catalog';
import { serviceFaqs } from '@/lib/faq';
import {
  createSimulatedQuoteRequest,
  loadPricingSettings,
  loadSimulatedQuoteRequests,
  saveSimulatedQuoteRequests,
} from '@/lib/owner-store';
import {
  addOnOptions,
  calculateQuote,
  decodeQuote,
  frequencyOptions,
  initialQuote,
  isValidQuote,
  money,
  quoteParams,
  wholeDollar,
  type Quote,
  type Service,
} from '@/lib/quote';

const OwnerDashboard = lazy(() => import('@/pages/OwnerDashboard').then((m) => ({ default: m.OwnerDashboard })));
const storageKey = 'pristine-demo-quote';

function readStoredQuote(): Quote | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidQuote(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function ServiceCard({ id }: { id: Service }) {
  const s = servicesCatalog[id];
  const pricing = useMemo(() => loadPricingSettings(), []);
  return (
    <article className="service-card">
      <Link href={`/services/${id}`} className="card-image-link focus-ring" data-testid={`service-card-${id}`}>
        <img src={s.photo} alt={s.alt} width="1024" height="1024" loading="lazy" />
        <span className="card-number">{s.number}</span>
        <span className="image-arrow">
          <ArrowRight size={17} />
        </span>
      </Link>
      <div className="service-card-copy">
        <p className="eyebrow">
          From {wholeDollar(pricing.serviceBases[id])} <small>CAD · before GST</small>
        </p>
        <h3 className="serif">{s.title}</h3>
        <p>{s.intro}</p>
        <Link className="text-link focus-ring" href={`/services/${id}`}>
          What’s included <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

function Services() {
  return (
    <Shell>
      <Meta
        title="Edmonton cleaning services"
        description="Compare residential, commercial, move-in/move-out, and deep cleaning concepts with illustrative starting prices and clear scope."
      />
      <PageTitle
        kicker="Service menu · Edmonton, Alberta concept"
        title="Tailored cleaning, room by room."
        text="Four ways to reset a home or workplace. Starting amounts are illustrative before 5% GST and are not offers from a real provider."
      />
      <section className="page-wrap listing-services">
        {serviceOrder.map((id) => (
          <ServiceCard key={id} id={id} />
        ))}
      </section>
      <section className="page-wrap service-note">
        <p className="serif">Not sure where to begin?</p>
        <p>
          The sample quote tool lets you compare room size, service type, cadence, and optional extras without sending
          anything.
        </p>
        <Link className="btn btn-gold focus-ring" href="/quote">
          Shape a sample quote <ArrowRight size={16} />
        </Link>
      </section>
    </Shell>
  );
}

function ServiceDetail({ id }: { id: Service }) {
  const s = servicesCatalog[id];
  const pricing = useMemo(() => loadPricingSettings(), []);
  return (
    <Shell>
      <Meta
        title={`${s.title} — service details`}
        description={`${s.title} concept details and illustrative starting price from Pristine & Co. Not a real cleaning service.`}
      />
      <section className="detail-hero page-wrap">
        <div className="detail-copy">
          <p className="eyebrow">Service option / {s.number}</p>
          <h1 className="serif">
            {s.title}
            <br />
            <em>{s.subtitle}</em>
          </h1>
          <p>
            {s.intro} Built as a clear Edmonton, Alberta service concept, with a sample starting point of{' '}
            <strong>{wholeDollar(pricing.serviceBases[id])} CAD before GST.</strong>
          </p>
          <div className="detail-actions">
            <Link
              href={`/book?${quoteParams({ ...initialQuote, service: id })}`}
              className="btn btn-gold focus-ring"
              data-testid={`detail-book-${id}`}
            >
              Book this service <ArrowRight size={16} />
            </Link>
            <Link
              href={`/quote?${quoteParams({ ...initialQuote, service: id })}`}
              className="btn btn-navy focus-ring"
              data-testid={`detail-estimate-${id}`}
            >
              Estimate this service <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <img className="detail-image" src={s.photo} alt={s.alt} width="1024" height="1024" />
      </section>
      <section className="detail-body page-wrap">
        <div>
          <p className="eyebrow">The outline</p>
          <h2 className="serif">What this concept includes.</h2>
        </div>
        <ul className="include-list">
          {s.details.map((d) => (
            <li key={d}>
              <span>
                <Check size={16} />
              </span>
              {d}
            </li>
          ))}
        </ul>
        <p className="detail-disclaimer">
          Illustrative scope only. Actual scope and pricing cannot be confirmed because Pristine &amp; Co. is not an
          operating business.
        </p>
      </section>
      <section className="detail-related">
        <div className="page-wrap related-inner">
          <span>Prefer to compare all four options?</span>
          <Link className="text-link focus-ring" href="/services">
            Return to the service menu <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </Shell>
  );
}

function QuoteTool() {
  const { today } = useEdmonton();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const decoded = useMemo(() => decodeQuote(search), [search]);

  const [q, setQ] = useState<Quote>(() => {
    if (decoded.hasParams && decoded.quote) return decoded.quote;
    if (decoded.hasParams && !decoded.quote) return initialQuote;
    return readStoredQuote() || initialQuote;
  });

  const [invalidMessage, setInvalidMessage] = useState(
    decoded.hasParams && !decoded.quote
      ? 'The quote details in this link were not valid. A fresh sample has been started.'
      : '',
  );

  useEffect(() => {
    if (decoded.hasParams && decoded.quote) {
      setQ(decoded.quote);
      setInvalidMessage('');
    } else if (decoded.hasParams && !decoded.quote) {
      setQ(initialQuote);
      setInvalidMessage('The quote details in this link were not valid. A fresh sample has been started.');
    }
  }, [decoded]);

  const stage = params.get('stage') === 'inquiry' && (!decoded.hasParams || decoded.quote) ? 'inquiry' : 'estimate';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const pricing = useMemo(() => loadPricingSettings(), []);

  const totals = useMemo(() => calculateQuote(q, pricing), [q, pricing]);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(q));
    } catch {
      // Ignore sessionStorage restrictions in private browsing environments.
    }
  }, [q]);

  function update(next: Quote) {
    setQ(next);
    setInvalidMessage('');
    const keepStage = stage === 'inquiry' ? 'inquiry' : '';
    setLocation(`/quote?${quoteParams(next, keepStage)}`, { replace: true });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (
      !name.trim() ||
      name.trim().length > 100 ||
      !email.trim() ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !date ||
      date < todayIso()
    ) {
      setFormError(
        'Add a name (up to 100 characters), a valid email (up to 254 characters), and today or a future requested date.',
      );
      return;
    }
    const existing = loadSimulatedQuoteRequests();
    const created = createSimulatedQuoteRequest(
      {
        customerName: name,
        customerEmail: email,
        requestedDate: date,
        note,
        quote: q,
      },
      existing,
      pricing,
    );
    if (!created.ok || !saveSimulatedQuoteRequests(created.nextItems)) {
      setFormError(created.ok ? 'Cannot save this inquiry. Enable browser session storage.' : created.error);
      return;
    }
    setName('');
    setEmail('');
    setDate('');
    setNote('');
    setFormError('');
    setSubmitted(true);
  }

  function reset() {
    setQ(initialQuote);
    setName('');
    setEmail('');
    setDate('');
    setNote('');
    setFormError('');
    setInvalidMessage('');
    setSubmitted(false);
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors.
    }
    setLocation('/quote', { replace: true });
  }

  function jumpToSummary() {
    const el = document.getElementById('estimate-summary');
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  return (
    <Shell>
      <Meta
        title={stage === 'inquiry' ? 'Simulated booking inquiry' : 'Illustrative cleaning quote'}
        description="Adjust an illustrative Edmonton, Alberta cleaning estimate and try a simulated inquiry. Fictional entries stay in this tab’s session storage."
      />
      <PageTitle
        kicker="Instant pricing"
        title={stage === 'inquiry' ? 'A no-pressure next step.' : 'Build your sample estimate.'}
        text="Adjust the details to see an illustrative estimate. Use fictional inputs only. Entries stay in this browser tab’s session storage."
      />
      <div className="mobile-quote-bar" data-testid="mobile-quote-bar">
        <div className="page-wrap mobile-quote-bar-inner">
          <div>
            <span className="mobile-bar-label">
              {servicesCatalog[q.service].shortTitle} · {q.beds}b/{q.baths}ba
            </span>
            <strong className="serif" aria-live="polite" data-testid="mobile-bar-total">
              {money(totals.total)} <small>incl. GST</small>
            </strong>
          </div>
          <button type="button" className="btn btn-gold mobile-bar-btn focus-ring" onClick={jumpToSummary}>
            Summary <ArrowDown size={14} />
          </button>
        </div>
      </div>
      <section className="page-wrap quote-layout">
        <div className="quote-controls">
          {invalidMessage && (
            <div className="inline-alert" role="alert" data-testid="quote-invalid-alert">
              {invalidMessage}
            </div>
          )}
          <div className="control-block">
            <div className="control-title">
              <span className="step-num">01</span>
              <div>
                <h2>Choose a service</h2>
                <p>One starting point for your estimate.</p>
              </div>
            </div>
            <div className="select-service">
              {serviceOrder.map((k) => (
                <button
                  type="button"
                  key={k}
                  className={`service-choice focus-ring ${q.service === k ? 'selected' : ''}`}
                  onClick={() => update({ ...q, service: k })}
                  aria-pressed={q.service === k}
                  data-testid={`service-${k}`}
                >
                  <span>{servicesCatalog[k].title}</span>
                  <small>from {wholeDollar(pricing.serviceBases[k])}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="control-block">
            <div className="control-title">
              <span className="step-num">02</span>
              <div>
                <h2>Set the size</h2>
                <p>Rooms or workspace zones are capped to keep the example useful.</p>
              </div>
            </div>
            <div className="counter-row">
              <span>
                {q.service === 'commercial' ? 'Office zones / rooms' : 'Bedrooms'} <small>0–8</small>
              </span>
              <div className="counter">
                <button
                  type="button"
                  className="focus-ring"
                  aria-label="Remove bedroom"
                  disabled={q.beds === 0}
                  onClick={() => update({ ...q, beds: Math.max(0, q.beds - 1) })}
                  data-testid="bedroom-minus"
                >
                  <Minus size={15} />
                </button>
                <output aria-live="polite" data-testid="bedroom-count">
                  {q.beds}
                </output>
                <button
                  type="button"
                  className="focus-ring"
                  aria-label="Add bedroom"
                  disabled={q.beds === 8}
                  onClick={() => update({ ...q, beds: Math.min(8, q.beds + 1) })}
                  data-testid="bedroom-plus"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
            <div className="counter-row">
              <span>
                {q.service === 'commercial' ? 'Restrooms' : 'Bathrooms'} <small>1–6</small>
              </span>
              <div className="counter">
                <button
                  type="button"
                  className="focus-ring"
                  aria-label="Remove bathroom"
                  disabled={q.baths === 1}
                  onClick={() => update({ ...q, baths: Math.max(1, q.baths - 1) })}
                  data-testid="bathroom-minus"
                >
                  <Minus size={15} />
                </button>
                <output aria-live="polite" data-testid="bathroom-count">
                  {q.baths}
                </output>
                <button
                  type="button"
                  className="focus-ring"
                  aria-label="Add bathroom"
                  disabled={q.baths === 6}
                  onClick={() => update({ ...q, baths: Math.min(6, q.baths + 1) })}
                  data-testid="bathroom-plus"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="control-block">
            <div className="control-title">
              <span className="step-num">03</span>
              <div>
                <h2>Choose a frequency</h2>
                <p>Recurring discounts apply to cleaning only.</p>
              </div>
            </div>
            <div className="frequency-list">
              {frequencyOptions.map((f) => (
                <label key={f.key} className={`frequency-option ${q.frequency === f.key ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="frequency"
                    value={f.key}
                    checked={q.frequency === f.key}
                    onChange={() => update({ ...q, frequency: f.key })}
                    data-testid={`frequency-${f.key}`}
                  />
                  <span>{f.label}</span>
                  {f.discount > 0 && <small>{Math.round(f.discount * 100)}% off cleaning</small>}
                </label>
              ))}
            </div>
          </div>

          <div className="control-block">
            <div className="control-title">
              <span className="step-num">04</span>
              <div>
                <h2>Add an extra detail</h2>
                <p>Optional examples, not discounted.</p>
              </div>
            </div>
            <div className="addon-list">
              {addOnOptions.map((a) => (
                <label key={a.key} className="addon-option">
                  <input
                    type="checkbox"
                    checked={q[a.key]}
                    onChange={(e) => update({ ...q, [a.key]: e.target.checked })}
                    data-testid={`addon-${a.key}`}
                  />
                  <span>{a.label}</span>
                  <small>+{money(pricing.addOns[a.key])}</small>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside
          id="estimate-summary"
          className="estimate-card"
          aria-label="Itemized illustrative estimate"
          data-testid="estimate-summary"
        >
          <div className="estimate-head">
            <div>
              <p className="eyebrow">Your sample estimate</p>
              <h2 className="serif">Plainly itemized.</h2>
            </div>
            <span className="estimate-mark">
              <Sparkles size={18} />
            </span>
          </div>
          <div className="estimate-lines">
            <div>
              <span>
                {servicesCatalog[q.service].title} · {q.beds} {q.service === 'commercial' ? 'zone' : 'bed'} / {q.baths}{' '}
                {q.service === 'commercial' ? 'restroom' : 'bath'}
              </span>
              <strong data-testid="line-cleaning">{money(totals.cleaning)}</strong>
            </div>
            {totals.discount > 0 && (
              <div className="discount-line">
                <span>{frequencyOptions.find((f) => f.key === q.frequency)?.label} discount</span>
                <strong data-testid="line-discount">−{money(totals.discount)}</strong>
              </div>
            )}
            {addOnOptions
              .filter((a) => q[a.key])
              .map((a) => (
                <div key={a.key}>
                  <span>{a.label}</span>
                  <strong>{money(pricing.addOns[a.key])}</strong>
                </div>
              ))}
            <div className="estimate-rule" />
            <div>
              <span>Pre-tax</span>
              <strong data-testid="line-pretax">{money(totals.pretax)}</strong>
            </div>
            <div>
              <span>GST · 5%</span>
              <strong data-testid="line-gst">{money(totals.gst)}</strong>
            </div>
          </div>
          <div className="estimate-total">
            <span>Illustrative total</span>
            <strong aria-live="polite" aria-atomic="true" data-testid="estimate-total">
              {money(totals.total)}
            </strong>
            <small>CAD · incl. GST</small>
          </div>
          <EstimatePrint quote={q} pricing={pricing} />
          <div className="assumption-box">
            <strong>How this estimate is modelled</strong>
            <p>
              {servicesCatalog[q.service].title} starts at {wholeDollar(pricing.serviceBases[q.service])} CAD before GST for
              one room and one bathroom. A studio uses the same base. Additional rooms or zones cost{' '}
              {money(pricing.extraBed)} each and additional bathrooms cost {money(pricing.extraBath)} each, multiplied
              by {servicesCatalog[q.service].multiplier} for this service before rounding. Discounts apply only to
              cleaning, not extras. GST is 5%.
            </p>
            <p>All prices and estimates are illustrative, not offers from a real provider.</p>
          </div>
          {stage === 'estimate' ? (
            <div className="estimate-cta-stack">
              <Link
                href={`/book?${quoteParams(q)}`}
                className="btn btn-gold estimate-cta focus-ring"
                data-testid="quote-book-cta"
              >
                Schedule this clean <ArrowRight size={16} />
              </Link>
              <button
                type="button"
                className="btn btn-navy estimate-cta-secondary focus-ring"
                onClick={() => {
                  setSubmitted(false);
                  setLocation(`/quote?${quoteParams(q, 'inquiry')}`);
                }}
                data-testid="inquiry-continue"
              >
                Continue to simulated inquiry <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="inquiry-area" data-testid="inquiry-section">
              <div className="inquiry-heading">
                <h3>Try the form</h3>
                <p>{sessionNotice}</p>
              </div>
              {submitted ? (
                <div className="success-box" role="status" data-testid="demo-confirmation">
                  <span>
                    <Check size={18} />
                  </span>
                  <div>
                    <strong>Inquiry saved in this tab’s Owner Demo. Nothing was sent.</strong>
                    <p>The form fields have been cleared. Reset Demo Data removes the saved inquiry.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} onChange={() => setFormError('')} noValidate>
                  <label htmlFor="inq-name">Name</label>
                  <input
                    id="inq-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="off"
                    maxLength={100}
                    required
                    data-testid="inquiry-name"
                  />
                  <label htmlFor="inq-email">Email</label>
                  <input
                    id="inq-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="off"
                    maxLength={254}
                    required
                    data-testid="inquiry-email"
                  />
                  <label htmlFor="inq-date">Requested date</label>
                  <input
                    id="inq-date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    data-testid="inquiry-date"
                  />
                  <label htmlFor="inq-note">Optional note</label>
                  <textarea
                    id="inq-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    maxLength={300}
                    data-testid="inquiry-note"
                  />
                  {formError && (
                    <p className="form-error" role="alert" data-testid="inquiry-error">
                      {formError}
                    </p>
                  )}
                  <button className="btn btn-gold form-submit focus-ring" type="submit" data-testid="inquiry-submit">
                    Save demo inquiry <ArrowRight size={15} />
                  </button>
                </form>
              )}
            </div>
          )}
          <button type="button" className="reset-button focus-ring" onClick={reset} data-testid="quote-reset">
            Reset sample details
          </button>
        </aside>
      </section>
      <div className="page-wrap quote-back">
        <Link href="/services" className="text-link focus-ring">
          Back to service options <ArrowRight size={15} />
        </Link>
      </div>
    </Shell>
  );
}

const faqItems = [
  [
    'Is Pristine & Co. a real cleaning company?',
    'No. Pristine & Co. is a fictional Edmonton, Alberta portfolio concept created by Elite Digital Studio. There is no operating business, staff, service schedule, or real customer service.',
  ],
  [
    'Will my inquiry reach anyone?',
    'No. Your fictional request is visible only in the simulated Owner Demo in this tab. No email or message is sent.',
  ],
  [
    'Are the prices real or guaranteed?',
    'No. All amounts are illustrative assumptions to demonstrate transparent pricing. They are not offers, quotes from a provider, or a promise of service.',
  ],
  ['What is saved in this browser?', sessionNotice],
  [
    'How does the Edmonton-area postal check work?',
    'It validates a Canadian postal-code format and checks rough prefix examples for Edmonton (T5/T6), Sherwood Park (T8A–T8C), and St. Albert (T8N). It is not a live serviceability check.',
  ],
  [
    'Are eco-minded or fragrance-free supplies available?',
    'The concept highlights eco-minded and fragrance-free supplies as an illustrative preference, but no products or real cleaning services are offered.',
  ],
  ...serviceFaqs(),
];

function FAQ() {
  const [opened, setOpened] = useState<number | null>(0);
  return (
    <Shell>
      <Meta
        title="Frequently asked questions"
        description="Answers about Pristine & Co. illustrative pricing, simulated inquiries, and fictional Edmonton demo status."
      />
      <PageTitle
        kicker="A few useful clarifications"
        title="Good questions, clear answers."
        text="This concept is designed to show how an Edmonton cleaning business could explain its options. It does not provide cleaning services."
      />
      <section className="page-wrap faq-layout">
        <div className="faq-aside">
          <p className="eyebrow">Before you explore</p>
          <p className="serif">This is a portfolio demo, not a business.</p>
          <Link href="/quote" className="btn btn-gold focus-ring">
            Explore sample pricing <ArrowRight size={16} />
          </Link>
        </div>
        <div className="faq-list">
          {faqItems.map(([q, a], i) => (
            <article className={`faq-item ${opened === i ? 'open' : ''}`} key={q}>
              <h2>
                <button
                  type="button"
                  className="focus-ring"
                  aria-expanded={opened === i}
                  aria-controls={opened === i ? `faq-answer-${i}` : undefined}
                  onClick={() => setOpened(opened === i ? null : i)}
                  data-testid={`faq-toggle-${i}`}
                >
                  {q}
                  <ChevronDown size={19} />
                </button>
              </h2>
              {opened === i && (
                <p id={`faq-answer-${i}`} className="faq-answer">
                  {a}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function NotFound() {
  return (
    <Shell>
      <Meta title="Page not found" description="This page is not part of the Pristine & Co. portfolio concept." />
      <section className="not-found page-wrap">
        <p className="eyebrow">404 / wrong turn</p>
        <h1 className="serif">
          This room isn’t
          <br />
          <em>on the floor plan.</em>
        </h1>
        <p>The page may have moved, or it may not be part of this concept.</p>
        <Link href="/" className="btn btn-gold focus-ring">
          Back to the home page <ArrowRight size={16} />
        </Link>
      </section>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/services" component={Services} />
        <Route path="/services/standard">{() => <ServiceDetail id="standard" />}</Route>
        <Route path="/services/residential">{() => <ServiceDetail id="standard" />}</Route>
        <Route path="/services/commercial">{() => <ServiceDetail id="commercial" />}</Route>
        <Route path="/services/deep">{() => <ServiceDetail id="deep" />}</Route>
        <Route path="/services/move-out">{() => <ServiceDetail id="move-out" />}</Route>
        <Route path="/book" component={Book} />
        <Route path="/quote" component={QuoteTool} />
        <Route path="/faq" component={FAQ} />
        <Route path="/owner-preview">
          <Suspense fallback={<main role="status">Loading owner demo…</main>}>
            <OwnerDashboard />
          </Suspense>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

export default function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Router />
    </WouterRouter>
  );
}
