import { useState } from 'react';
import { Link } from 'wouter';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  ChevronDown,
  Coffee,
  KeyRound,
  Leaf,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { servicesCatalog } from '@/lib/catalog';
import { serviceFaqs } from '@/lib/faq';
import { initialQuote, quoteParams, wholeDollar, type PricingSettings, type Service } from '@/lib/quote';

export const trustItems = [
  { icon: ShieldCheck, label: 'Bonded & insured' },
  { icon: UserCheck, label: 'Background-checked cleaners' },
  { icon: BadgeCheck, label: 'Satisfaction guarantee' },
  { icon: Leaf, label: 'Eco-minded products' },
];

export function HeroTrust() {
  return (
    <div className="hero-trust" data-testid="hero-trust">
      <ul className="hero-pillars" aria-label="Sample trust badges">
        {trustItems.map(({ icon: Icon, label }) => (
          <li key={label}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <p className="hero-trust-note">Sample trust badges for this fictional concept.</p>
    </div>
  );
}

const showcase: { id: Service; label: string; headline: string; body: string; points: string[] }[] = [
  {
    id: 'standard',
    label: 'Regular cleaning',
    headline: 'Come home to a house that’s already done.',
    body: 'Weekly, every-two-week or monthly visits that keep kitchens, bathrooms and floors guest-ready, so the weekend is yours again.',
    points: ['Same checklist every visit', 'Save up to 20% on a recurring plan', 'Pause or cancel anytime'],
  },
  {
    id: 'deep',
    label: 'Deep cleaning',
    headline: 'Reset the rooms that never quite feel clean.',
    body: 'A slower, top-to-bottom pass for buildup, baseboards, grout and high-reach dust. Ideal before guests, after a renovation, or as a first visit.',
    points: ['Grout, tile edges and fixtures detailed', 'Baseboards and frames hand-wiped', 'Vents and light fixtures dusted'],
  },
  {
    id: 'move-out',
    label: 'Move-in / move-out',
    headline: 'Hand over the keys without the scrubbing.',
    body: 'An empty-home clean that covers the places landlords and new owners look first, so moving day is about boxes, not baseboards.',
    points: ['Inside closets, shelves and drawers', 'Walls and switches spot-cleaned', 'Appliance exteriors and sills detailed'],
  },
];

export function ServiceShowcase({ pricing }: { pricing: PricingSettings }) {
  const turnoverQuote = { ...initialQuote, laundry: true };
  const turnoverFrom = pricing.serviceBases.standard + pricing.addOns.laundry;
  return (
    <section className="home-section page-wrap" aria-labelledby="services-heading">
      <div className="editorial-heading">
        <p className="eyebrow eyebrow-lined">Our Cleaning Services</p>
        <h2 className="serif" id="services-heading">
          Tailored Cleaning for Every Space.
        </h2>
        <p>Four ways to get your time back. Every option shows its starting price before you commit to anything.</p>
      </div>

      <div className="service-rows">
        {showcase.map((item) => {
          const s = servicesCatalog[item.id];
          return (
            <article className="service-row" key={item.id}>
              <Link
                href={`/services/${item.id}`}
                className="service-row-media focus-ring"
                aria-label={`${s.title} details`}
                data-testid={`service-card-${item.id}`}
              >
                <img src={s.photo} alt={s.alt} width="1024" height="1024" loading="lazy" decoding="async" />
                <span className="card-price-pill">From {wholeDollar(pricing.serviceBases[item.id])}</span>
              </Link>
              <div className="service-row-copy">
                <p className="eyebrow">{item.label}</p>
                <h3 className="serif">{item.headline}</h3>
                <p>{item.body}</p>
                <ul className="check-list">
                  {item.points.map((point) => (
                    <li key={point}>
                      <Check size={15} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="service-row-actions">
                  <Link
                    className="btn btn-navy focus-ring"
                    href={`/quote?${quoteParams({ ...initialQuote, service: item.id })}`}
                    data-testid={`service-quote-${item.id}`}
                  >
                    Get a quote <ArrowRight size={16} />
                  </Link>
                  <Link className="text-link focus-ring" href={`/services/${item.id}`}>
                    What’s included <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <article className="turnover-panel" data-testid="service-turnover">
        <div>
          <p className="eyebrow eyebrow-gold">Airbnb turnover</p>
          <h3 className="serif">Five-star ready between every guest.</h3>
          <p>
            A fast, consistent reset between stays: bathrooms and kitchen sanitized, floors done, linens washed and
            folded, so the next check-in opens the door to a spotless suite.
          </p>
          <div className="service-row-actions">
            <Link
              className="btn btn-gold focus-ring"
              href={`/quote?${quoteParams(turnoverQuote)}`}
              data-testid="service-quote-turnover"
            >
              Price a turnover <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="turnover-side">
          <p className="turnover-price">
            From {wholeDollar(turnoverFrom)} <small>CAD · before GST</small>
          </p>
          <ul className="check-list">
            <li>
              <Check size={15} aria-hidden="true" />
              Same-day resets between check-out and check-in
            </li>
            <li>
              <Check size={15} aria-hidden="true" />
              Laundry &amp; folding included in the price
            </li>
            <li>
              <Check size={15} aria-hidden="true" />
              Recurring discounts for busy listings
            </li>
          </ul>
          <p className="turnover-note">Quoted as a Residential clean with the Laundry &amp; folding add-on.</p>
        </div>
      </article>

      <p className="commercial-line">
        <span>
          <strong>Cleaning a workplace?</strong> Offices, studios and client-facing spaces from{' '}
          {wholeDollar(pricing.serviceBases.commercial)} before GST.
        </span>
        <Link className="text-link focus-ring" href="/services/commercial" data-testid="service-card-commercial">
          Commercial cleaning <ArrowRight size={15} />
        </Link>
      </p>
    </section>
  );
}

const steps = [
  {
    icon: ReceiptText,
    title: 'Get a quote',
    text: 'Choose your service and rooms. Your itemized price, GST included, appears instantly.',
    href: '/quote',
    cta: 'Start a quote',
  },
  {
    icon: CalendarCheck,
    title: 'Book a time',
    text: 'Pick a day and arrival window that suits you. No phone calls or back-and-forth.',
    href: '/book',
    cta: 'See times',
  },
  {
    icon: Sparkles,
    title: 'We clean',
    text: 'A vetted team arrives with supplies and works through the checklist, room by room.',
  },
  {
    icon: Coffee,
    title: 'You relax',
    text: 'Walk into a spotless home. If something was missed, the guarantee covers a re-clean.',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section" aria-labelledby="how-heading">
      <div className="page-wrap">
        <div className="editorial-heading">
          <p className="eyebrow eyebrow-lined">How it works</p>
          <h2 className="serif" id="how-heading">
            Four steps to a spotless home.
          </h2>
        </div>
        <ol className="how-steps">
          {steps.map(({ icon: Icon, title, text, href, cta }, i) => (
            <li key={title}>
              <div className="how-step-top">
                <span className="how-step-number serif">0{i + 1}</span>
                <span className="how-step-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
              </div>
              <h3 className="serif">{title}</h3>
              <p>{text}</p>
              {href && cta && (
                <Link className="text-link focus-ring" href={href}>
                  {cta} <ArrowRight size={15} />
                </Link>
              )}
            </li>
          ))}
        </ol>
        <p className="section-note">Illustrative process for a fictional business. No real visits are scheduled.</p>
      </div>
    </section>
  );
}

const results = [
  'Counters, sinks and stovetops wiped streak-free',
  'Bathrooms sanitized, with taps, glass and mirrors polished',
  'Floors vacuumed and mopped right to the edges',
  'Baseboards, ledges and high-reach dust taken care of',
];

export function Results() {
  const photo = servicesCatalog.deep;
  return (
    <section className="home-section page-wrap results-grid" aria-labelledby="results-heading">
      <figure className="results-media">
        <img src={photo.photo} alt={photo.alt} width="1024" height="1024" loading="lazy" decoding="async" />
        <figcaption>Illustrative image for this concept</figcaption>
      </figure>
      <div>
        <p className="eyebrow">The result</p>
        <h2 className="serif section-title" id="results-heading">
          Walk in.
          <br />
          Notice the difference.
        </h2>
        <p className="section-lede">
          A clean you can see the moment you open the door, and still feel a few days later.
        </p>
        <ul className="check-list results-list">
          {results.map((r) => (
            <li key={r}>
              <Check size={15} aria-hidden="true" />
              {r}
            </li>
          ))}
        </ul>
        <div className="guarantee-card">
          <KeyRound size={18} aria-hidden="true" />
          <p>
            <strong>Satisfaction guarantee (sample).</strong> Not happy with an area? Say so within 24 hours and it is
            re-cleaned at no charge.
          </p>
        </div>
      </div>
    </section>
  );
}

const reviews = [
  {
    quote:
      'I got my price on a lunch break, booked the same afternoon, and came home to a kitchen that looked staged. The total matched the quote to the dollar.',
    name: 'Priya S.',
    detail: 'Glenora, Edmonton · Regular cleaning',
  },
  {
    quote: 'Our move-out clean was done before the walkthrough. One less thing to think about on moving day.',
    name: 'Daniel K.',
    detail: 'Sherwood Park · Move-out',
  },
  {
    quote: 'Turnovers between guests used to eat my weekends. Now the suite is simply ready.',
    name: 'Maya R.',
    detail: 'St. Albert · Airbnb turnover',
  },
];

function Stars() {
  return (
    <span className="review-stars" role="img" aria-label="5 out of 5 stars (sample rating)">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={15} fill="currentColor" aria-hidden="true" />
      ))}
    </span>
  );
}

export function Testimonials() {
  return (
    <section className="reviews-section" aria-labelledby="reviews-heading">
      <div className="page-wrap">
        <div className="reviews-heading">
          <div>
            <p className="eyebrow">Sample reviews</p>
            <h2 className="serif section-title" id="reviews-heading">
              What a happy client might say.
            </h2>
          </div>
          <p className="section-note">
            Fictional demo content. These are sample reviews written for this concept, not real customers.
          </p>
        </div>
        <div className="reviews-grid">
          {reviews.map((r, i) => (
            <figure className={`review-card ${i === 0 ? 'review-featured' : ''}`} key={r.name} data-testid="sample-review">
              <div className="review-top">
                <Stars />
                <span className="sample-tag">Sample review</span>
              </div>
              <blockquote className={i === 0 ? 'serif' : undefined}>“{r.quote}”</blockquote>
              <figcaption>
                <strong>{r.name}</strong>
                <span>{r.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeFaq({ pricing }: { pricing: PricingSettings }) {
  const [opened, setOpened] = useState<number | null>(0);
  const items = serviceFaqs(pricing);
  return (
    <section className="home-section page-wrap home-faq" aria-labelledby="home-faq-heading">
      <div>
        <p className="eyebrow">Questions, answered</p>
        <h2 className="serif section-title" id="home-faq-heading">
          Good to know before you book.
        </h2>
        <p className="section-lede">Pricing, supplies, pets, access and cancellations, in plain language.</p>
        <Link className="text-link focus-ring" href="/faq">
          See all questions <ArrowRight size={15} />
        </Link>
      </div>
      <div className="faq-list">
        {items.map(([q, a], i) => (
          <article className={`faq-item ${opened === i ? 'open' : ''}`} key={q}>
            <h3>
              <button
                type="button"
                className="focus-ring"
                aria-expanded={opened === i}
                aria-controls={opened === i ? `home-faq-answer-${i}` : undefined}
                onClick={() => setOpened(opened === i ? null : i)}
                data-testid={`home-faq-toggle-${i}`}
              >
                {q}
                <ChevronDown size={19} aria-hidden="true" />
              </button>
            </h3>
            {opened === i && (
              <p id={`home-faq-answer-${i}`} className="faq-answer">
                {a}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
