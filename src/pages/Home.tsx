import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  Home as HomeIcon,
  Leaf,
  MapPin,
  Minus,
  PackageOpen,
  Plus,
  ReceiptText,
  Sparkles,
} from 'lucide-react';
import heroLuxury from '@/assets/hero-luxury-kitchen.jpg';
import { Meta, Shell } from '@/components/Shell';
import { edmontonAreas, serviceOrder, servicesCatalog } from '@/lib/catalog';
import { loadPricingSettings } from '@/lib/owner-store';
import {
  calculateQuote,
  checkPostalCoverage,
  frequencyOptions,
  initialQuote,
  money,
  quoteParams,
  wholeDollar,
  type Quote,
  type Service,
} from '@/lib/quote';

const cardIcons: Record<Service, typeof HomeIcon> = {
  standard: HomeIcon,
  commercial: Building2,
  'move-out': PackageOpen,
  deep: Sparkles,
};

export function Home() {
  const [postal, setPostal] = useState('');
  const [postalResult, setPostalResult] = useState('');
  const [previewBeds, setPreviewBeds] = useState(2);
  const [previewBaths, setPreviewBaths] = useState(1);
  const pricing = useMemo(() => loadPricingSettings(), []);

  const previewQuote: Quote = { ...initialQuote, beds: previewBeds, baths: previewBaths };
  const previewTotals = useMemo(() => calculateQuote(previewQuote, pricing), [previewBeds, previewBaths, pricing]);

  const checkPostal = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setPostalResult(checkPostalCoverage(postal).message);
  };

  const scrollToServiceArea = () => {
    const el = document.getElementById('service-area');
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  return (
    <Shell>
      <Meta
        title="Edmonton residential & commercial cleaning concept"
        description="Explore Pristine & Co., a fictional Edmonton, Alberta cleaning concept with residential, commercial, move-in/out, and deep cleaning options and illustrative pricing."
      />

      <section className="cinematic-hero">
        <div className="cinematic-hero-media" aria-hidden="true">
          <img
            src={heroLuxury}
            alt="Uniformed cleaner wiping a luxury veined marble kitchen countertop"
            width="1600"
            height="900"
            fetchPriority="high"
          />
          <div className="cinematic-hero-scrim" />
        </div>

        <div className="page-wrap cinematic-hero-inner">
          <div className="cinematic-hero-copy">
            <p className="eyebrow eyebrow-gold">Edmonton · Sherwood Park · St. Albert</p>
            <h1 className="serif">
              A cleaner home.
              <br />
              <em>A clearer mind.</em>
            </h1>
            <p className="cinematic-hero-lede">
              Reliable, detail-focused cleaning for homes and businesses in Edmonton, Alberta and surrounding areas.
            </p>
            <div className="hero-actions">
              <Link
                className="btn btn-gold focus-ring"
                href={`/book?${quoteParams(previewQuote)}`}
                data-testid="hero-book-cta"
              >
                Book a Cleaning <ArrowRight size={17} />
              </Link>
              <Link
                className="btn btn-outline-gold focus-ring"
                href={`/quote?${quoteParams(previewQuote)}`}
                data-testid="hero-quote-cta"
              >
                Get a Free Quote <ArrowRight size={17} />
              </Link>
            </div>
            <ul className="hero-pillars" aria-label="Concept highlights">
              <li>
                <ReceiptText size={16} aria-hidden="true" />
                <span>Clear Upfront Pricing</span>
              </li>
              <li>
                <Leaf size={16} aria-hidden="true" />
                <span>Eco-Minded Supplies</span>
              </li>
              <li>
                <CalendarClock size={16} aria-hidden="true" />
                <span>Flexible Scheduling &amp; Recurring Plans</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="hero-curve" aria-hidden="true">
          <svg viewBox="0 0 1440 96" preserveAspectRatio="none" focusable="false">
            <path
              d="M0,18 C280,92 610,76 930,36 C1170,6 1335,10 1440,26 L1440,96 L0,96 Z"
              fill="#f8f5ee"
            />
            <path
              d="M0,18 C280,92 610,76 930,36 C1170,6 1335,10 1440,26"
              fill="none"
              stroke="#d4b270"
              strokeWidth="3.5"
            />
          </svg>
        </div>
      </section>

      <section className="section page-wrap services-editorial">
        <div className="editorial-heading">
          <p className="eyebrow eyebrow-lined">Our Cleaning Services</p>
          <h2 className="serif">Tailored Cleaning for Every Space.</h2>
          <p>
            From busy Edmonton households to client-facing workplaces, choose the clean that fits your space.
          </p>
        </div>

        <div className="service-grid-four">
          {serviceOrder.map((id) => {
            const s = servicesCatalog[id];
            const Icon = cardIcons[id];
            return (
              <article className="editorial-service-card" key={id}>
                <Link
                  href={`/services/${id}`}
                  className="editorial-card-link focus-ring"
                  data-testid={`service-card-${id}`}
                >
                  <img src={s.photo} alt={s.alt} width="1024" height="1024" loading="lazy" />
                  <div className="editorial-card-scrim" />
                  <span className="card-number">{s.number}</span>
                  <span className="card-price-pill">From {wholeDollar(pricing.serviceBases[id])}</span>
                  <div className="editorial-card-body">
                    <div className="editorial-card-title-row">
                      <span className="editorial-card-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <h3 className="serif">{s.title}</h3>
                    </div>
                    <p>{s.cardCopy}</p>
                    <span className="editorial-card-arrow" aria-hidden="true">
                      <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="navy-concept-strip" aria-label="Edmonton demo service area summary">
        <div className="page-wrap navy-strip-inner">
          <div className="navy-strip-item">
            <Sparkles size={15} aria-hidden="true" />
            <span>Insured, background-checked team (sample)</span>
          </div>
          <span className="navy-strip-sep" aria-hidden="true" />
          <div className="navy-strip-item">
            <MapPin size={15} aria-hidden="true" />
            <span>Serving Edmonton &amp; Area</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-gold navy-strip-btn focus-ring"
            onClick={scrollToServiceArea}
            data-testid="strip-service-area-btn"
          >
            View Our Service Area <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <section className="estimate-teaser">
        <div className="page-wrap teaser-grid">
          <div>
            <p className="eyebrow eyebrow-gold">Instant pricing</p>
            <h2 className="serif">
              See your price
              <br />
              in seconds.
            </h2>
            <p>
              Pick your service, rooms, add-ons and how often. See your itemized price, including 5% GST, in seconds.
            </p>
            <Link
              className="btn btn-gold focus-ring"
              href={`/quote?${quoteParams(previewQuote)}`}
              data-testid="home-teaser-cta"
            >
              Get my full quote <ArrowRight size={16} />
            </Link>
          </div>
          <div className="sample-receipt" data-testid="home-instant-preview">
            <div className="receipt-top">
              <span>Instant sample</span>
              <span>Residential Cleaning</span>
            </div>
            <div className="home-counters">
              <div className="counter-row">
                <span>
                  Bedrooms <small>0–8</small>
                </span>
                <div className="counter">
                  <button
                    type="button"
                    className="focus-ring"
                    aria-label="Decrease sample bedrooms"
                    disabled={previewBeds === 0}
                    onClick={() => setPreviewBeds((b) => Math.max(0, b - 1))}
                    data-testid="home-bedroom-minus"
                  >
                    <Minus size={15} />
                  </button>
                  <output aria-live="polite" data-testid="home-bedroom-count">
                    {previewBeds}
                  </output>
                  <button
                    type="button"
                    className="focus-ring"
                    aria-label="Increase sample bedrooms"
                    disabled={previewBeds === 8}
                    onClick={() => setPreviewBeds((b) => Math.min(8, b + 1))}
                    data-testid="home-bedroom-plus"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              <div className="counter-row">
                <span>
                  Bathrooms <small>1–6</small>
                </span>
                <div className="counter">
                  <button
                    type="button"
                    className="focus-ring"
                    aria-label="Decrease sample bathrooms"
                    disabled={previewBaths === 1}
                    onClick={() => setPreviewBaths((b) => Math.max(1, b - 1))}
                    data-testid="home-bathroom-minus"
                  >
                    <Minus size={15} />
                  </button>
                  <output aria-live="polite" data-testid="home-bathroom-count">
                    {previewBaths}
                  </output>
                  <button
                    type="button"
                    className="focus-ring"
                    aria-label="Increase sample bathrooms"
                    disabled={previewBaths === 6}
                    onClick={() => setPreviewBaths((b) => Math.min(6, b + 1))}
                    data-testid="home-bathroom-plus"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>
            <div className="receipt-main">
              <span>
                Residential · {previewBeds} bed / {previewBaths} bath
              </span>
              <strong aria-live="polite" data-testid="home-preview-total">
                {money(previewTotals.total)}
              </strong>
            </div>
            <div className="receipt-detail">
              <span>Illustrative pre-tax</span>
              <span>{money(previewTotals.pretax)}</span>
            </div>
            <div className="receipt-detail">
              <span>GST · 5%</span>
              <span>{money(previewTotals.gst)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section page-wrap cadence">
        <div className="cadence-copy">
          <p className="eyebrow">Recurring plans</p>
          <h2 className="serif">
            Clean regularly.
            <br />
            Save up to 20%.
          </h2>
          <p>
            Weekly, every-two-weeks and monthly plans save on the cleaning portion of every visit. Cancel anytime.
          </p>
          <Link className="text-link focus-ring" href="/quote">
            Compare visit frequencies <ArrowRight size={15} />
          </Link>
        </div>
        <div className="cadence-list">
          {frequencyOptions.slice(1).map((f) => {
            const sample = calculateQuote({ ...initialQuote, beds: 1, baths: 1, frequency: f.key }, pricing);
            return (
              <Link
                className="cadence-row focus-ring"
                key={f.key}
                href={`/quote?${quoteParams({ ...initialQuote, beds: 1, baths: 1, frequency: f.key })}`}
                data-testid={`cadence-link-${f.key}`}
              >
                <div>
                  <span>{f.label}</span>
                  <small>From {wholeDollar(sample.total)} / visit incl. GST</small>
                </div>
                <strong>
                  {Math.round(f.discount * 100)}% off <small>cleaning portion</small>
                </strong>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="service-area" className="area-section">
        <div className="page-wrap area-grid">
          <div>
            <p className="eyebrow">Service area</p>
            <h2 className="serif">
              Do we clean
              <br />
              in your area?
            </h2>
            <p>Edmonton · Sherwood Park · St. Albert</p>
            <p className="small-muted">
              This is a rough demo check using Edmonton-area postal-code prefixes, not a live serviceability
              determination. Use a fictional postal code. This lookup is not saved.
            </p>
          </div>
          <form className="postal-box" onSubmit={checkPostal} noValidate>
            <label htmlFor="postal">Canadian postal code</label>
            <div className="postal-input">
              <input
                id="postal"
                value={postal}
                onChange={(e) => {
                  setPostal(e.target.value);
                  setPostalResult('');
                }}
                placeholder="T5A 1A1"
                maxLength={7}
                autoComplete="off"
                data-testid="postal-code-input"
              />
              <button type="submit" className="btn btn-navy focus-ring" data-testid="postal-check">
                Check area
              </button>
            </div>
            <p className={`postal-result ${postalResult ? 'shown' : ''}`} aria-live="polite" data-testid="postal-result">
              {postalResult || 'Enter an Edmonton-area code (e.g. T5A 1A1) to see approximate demo coverage.'}
            </p>
            <div className="area-chips">
              {edmontonAreas.map((area) => (
                <span key={area.prefix}>{area.label}</span>
              ))}
            </div>
          </form>
        </div>
      </section>

      <section className="last-cta page-wrap">
        <p className="eyebrow">Ready when you are</p>
        <h2 className="serif">
          See your price
          <br />
          in 30 seconds.
        </h2>
        <div className="last-cta-actions">
          <Link href="/book" className="btn btn-gold focus-ring">
            Book a Cleaning <ArrowRight size={16} />
          </Link>
          <Link href="/quote" className="btn btn-navy focus-ring">
            Get a Free Quote <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </Shell>
  );
}
