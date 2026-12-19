import { useEdmonton } from '@/lib/use-edmonton';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  Minus,
  Plus,
  ReceiptText,
  Sparkles,
} from 'lucide-react';
import { sessionNotice, Meta, Shell } from '@/components/Shell';
import { EstimatePrint } from '@/components/EstimatePrint';
import { serviceOrder, servicesCatalog } from '@/lib/catalog';
import {
  addDaysIso,
  BOOKING_DRAFT_KEY,
  createSimulatedBooking,
  formatHumanDate,
  getDaySlots,
  getMonthGrid,
  isDateSelectable,
  loadSimulatedBookings,
  nextOpenDateIso,
  parseIsoDate,
  saveSimulatedBookings,
  todayIso,
  type DaySchedule,
  type SimulatedBooking,
} from '@/lib/booking-store';
import { loadDaySchedules, loadPricingSettings } from '@/lib/owner-store';
import {
  addOnOptions,
  calculateQuote,
  checkPostalCoverage,
  decodeQuote,
  frequencyOptions,
  initialQuote,
  isValidQuote,
  money,
  quoteParams,
  wholeDollar,
  type Frequency,
  type Quote,
} from '@/lib/quote';

type Step = 1 | 2 | 3;

type DraftState = {
  step: Step;
  date: string;
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  postalCode: string;
  addressLabel: string;
  notes: string;
};

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function readStoredQuote(): Quote | null {
  try {
    const raw = sessionStorage.getItem('pristine-demo-quote');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidQuote(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readDraft(fallbackDate: string, schedules: DaySchedule[]): DraftState {
  try {
    const raw = sessionStorage.getItem(BOOKING_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        step: parsed.step === 2 || parsed.step === 3 ? parsed.step : 1,
        date:
          typeof parsed.date === 'string' && isDateSelectable(parsed.date, todayIso(), schedules)
            ? parsed.date
            : fallbackDate,
        timeSlot:
          typeof parsed.date === 'string' &&
          isDateSelectable(parsed.date, todayIso(), schedules) &&
          typeof parsed.timeSlot === 'string'
            ? parsed.timeSlot
            : '',
        customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
        customerEmail: typeof parsed.customerEmail === 'string' ? parsed.customerEmail : '',
        postalCode: typeof parsed.postalCode === 'string' ? parsed.postalCode : '',
        addressLabel: typeof parsed.addressLabel === 'string' ? parsed.addressLabel : '',
        notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      };
    }
  } catch {
    // Ignore storage issues.
  }
  return {
    step: 1,
    date: fallbackDate,
    timeSlot: '',
    customerName: '',
    customerEmail: '',
    postalCode: '',
    addressLabel: '',
    notes: '',
  };
}

export function Book() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const decoded = useMemo(() => decodeQuote(search), [search]);
  const { today, hour } = useEdmonton();
  const pricing = useMemo(() => loadPricingSettings(), []);
  const schedules = useMemo(() => loadDaySchedules(), []);
  const defaultOpenDate = useMemo(() => nextOpenDateIso(addDaysIso(today, 1), schedules), [today, schedules]);

  const [bookings, setBookings] = useState<SimulatedBooking[]>(() => loadSimulatedBookings(today));
  const [quote, setQuote] = useState<Quote>(() => {
    if (decoded.hasParams && decoded.quote) return decoded.quote;
    return readStoredQuote() || initialQuote;
  });
  const [lastRecurringFreq, setLastRecurringFreq] = useState<Exclude<Frequency, 'once'>>(() =>
    quote.frequency !== 'once' ? quote.frequency : 'biweekly',
  );

  const initialDraft = useMemo(() => readDraft(defaultOpenDate, schedules), [defaultOpenDate, schedules]);
  const [step, setStep] = useState<Step>(initialDraft.step);
  const [selectedDate, setSelectedDate] = useState<string>(initialDraft.date);
  const [selectedSlot, setSelectedSlot] = useState<string>(initialDraft.timeSlot);
  const [customerName, setCustomerName] = useState<string>(initialDraft.customerName);
  const [customerEmail, setCustomerEmail] = useState<string>(initialDraft.customerEmail);
  const [postalCode, setPostalCode] = useState<string>(initialDraft.postalCode);
  const [addressLabel, setAddressLabel] = useState<string>(initialDraft.addressLabel);
  const [notes, setNotes] = useState<string>(initialDraft.notes);
  const [stepError, setStepError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<SimulatedBooking | null>(null);

  const initialMonthDate = parseIsoDate(selectedDate) || new Date();
  const [viewYear, setViewYear] = useState(initialMonthDate.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(initialMonthDate.getUTCMonth());

  useEffect(() => {
    if (decoded.hasParams && decoded.quote) {
      setQuote(decoded.quote);
      if (decoded.quote.frequency !== 'once') {
        setLastRecurringFreq(decoded.quote.frequency);
      }
    }
  }, [decoded]);

  useEffect(() => {
    try {
      sessionStorage.setItem('pristine-demo-quote', JSON.stringify(quote));
    } catch {
      // Ignore storage errors.
    }
  }, [quote]);

  useEffect(() => {
    try {
      const draft: DraftState = {
        step,
        date: selectedDate,
        timeSlot: selectedSlot,
        customerName,
        customerEmail,
        postalCode,
        addressLabel,
        notes,
      };
      sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors.
    }
  }, [step, selectedDate, selectedSlot, customerName, customerEmail, postalCode, addressLabel, notes]);

  const totals = useMemo(() => calculateQuote(quote, pricing), [quote, pricing]);
  const monthCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const daySlots = useMemo(
    () => getDaySlots(selectedDate, bookings, today, schedules, hour),
    [selectedDate, bookings, today, schedules, hour],
  );

  // If selectedSlot became unavailable (e.g. booked or date changed), clear it cleanly
  useEffect(() => {
    if ((selectedSlot || step === 3) && !daySlots.some((s) => s.time === selectedSlot && s.available)) {
      setSelectedSlot('');
      if (step === 3) setStep(2);
    }
  }, [daySlots, selectedSlot, step]);
  useEffect(() => {
    if (!confirmedBooking && !isDateSelectable(selectedDate, today, schedules)) {
      const next = parseIsoDate(defaultOpenDate)!;
      setViewMonth(next.getUTCMonth());
      setViewYear(next.getUTCFullYear());
      setSelectedDate(defaultOpenDate);
      setSelectedSlot('');
      setStep(2);
    }
  }, [selectedDate, today, schedules, confirmedBooking, defaultOpenDate]);

  const currentMonthFloor = useMemo(() => {
    const dt = parseIsoDate(today) || new Date();
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
  }, [today]);

  const canGoPrevMonth =
    viewYear > currentMonthFloor.year || (viewYear === currentMonthFloor.year && viewMonth > currentMonthFloor.month);

  function goPrevMonth() {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function updateQuote(next: Quote) {
    setQuote(next);
    if (next.frequency !== 'once') {
      setLastRecurringFreq(next.frequency);
    }
    setLocation(`/book?${quoteParams(next)}`, { replace: true });
  }

  function toggleRecurringBanner() {
    updateQuote({
      ...quote,
      frequency: quote.frequency === 'once' ? lastRecurringFreq : 'once',
    });
  }

  function goToStep(target: Step) {
    setStepError('');
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.booking-main')?.focus());
    if (target === 3 && (!selectedDate || !selectedSlot)) {
      setStepError('Select an available date and time slot before continuing to confirmation.');
      setStep(2);
      return;
    }
    setStep(target);
  }

  function handleConfirm(e: FormEvent) {
    e.preventDefault();
    setStepError('');
    const result = createSimulatedBooking(
      {
        quote,
        date: selectedDate,
        timeSlot: selectedSlot,
        customerName,
        customerEmail,
        postalCode,
        addressLabel,
        notes,
      },
      loadSimulatedBookings(),
      todayIso(),
      schedules,
      pricing,
    );

    if (!result.ok) {
      setStepError(result.error);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.booking-main')?.focus());
      return;
    }

    if (!saveSimulatedBookings(result.nextBookings)) {
      setStepError('Cannot save this booking. Enable browser session storage.');
      return;
    }
    setBookings(result.nextBookings);
    setStep(1);
    setConfirmedBooking(result.booking);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.booking-main')?.focus());
    // Clear personal inputs after confirmation while preserving quote & selected date
    setCustomerName('');
    setCustomerEmail('');
    setPostalCode('');
    setAddressLabel('');
    setNotes('');
    setSelectedSlot('');
  }

  function startAnotherBooking() {
    setConfirmedBooking(null);
    setStepError('');
    setStep(2);
  }

  function jumpToSummary() {
    const el = document.getElementById('booking-summary');
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  const monthHeading = new Date(Date.UTC(viewYear, viewMonth, 1, 12)).toLocaleDateString('en-CA', {
    timeZone: 'America/Edmonton',
    month: 'long',
    year: 'numeric',
  });

  const postalHint = useMemo(() => {
    if (!postalCode.trim()) return null;
    return checkPostalCoverage(postalCode);
  }, [postalCode]);

  const activeFreqLabel = frequencyOptions.find((f) => f.key === quote.frequency)?.label || 'One-time';

  return (
    <Shell>
      <Meta
        title="Schedule your cleaning (Demo)"
        description="Three-step simulated booking experience for Pristine & Co., a fictional Edmonton, Alberta cleaning portfolio concept."
      />

      <section className="booking-banner">
        <div className="page-wrap booking-banner-inner">
          <div>
            <p className="eyebrow eyebrow-gold">Book Your Cleaning · Edmonton, Alberta (Simulated Demo)</p>
            <h1 className="serif">Schedule Your Cleaning</h1>
            <p className="booking-banner-sub">
              Quick, simple, and tailored to your space. All bookings are local browser simulations — no real
              appointments, payments, or messages are sent.
            </p>
          </div>
          <div className="booking-banner-pills" aria-hidden="true">
            <span>
              <Sparkles size={15} /> Select your package
            </span>
            <span>
              <CalendarDays size={15} /> Choose date &amp; time (MT)
            </span>
            <span>
              <Check size={15} /> Preview confirmation
            </span>
          </div>
        </div>
      </section>

      <div className="booking-stepper-wrap">
        <div className="page-wrap">
          <ol className="booking-stepper" aria-label="Booking progress">
            {[
              { num: 1 as Step, label: 'Choose Service' },
              { num: 2 as Step, label: 'Select Date & Time' },
              { num: 3 as Step, label: 'Confirm Booking' },
            ].map((item) => {
              const isCurrent = !confirmedBooking && step === item.num;
              const isDone = Boolean(confirmedBooking) || step > item.num;
              return (
                <li key={item.num} className={isCurrent ? 'current' : isDone ? 'done' : ''}>
                  <button
                    type="button"
                    className="stepper-btn focus-ring"
                    aria-current={isCurrent ? 'step' : undefined}
                    disabled={Boolean(confirmedBooking)}
                    onClick={() => goToStep(item.num)}
                    data-testid={`booking-step-${item.num}`}
                  >
                    <span className="stepper-badge">{isDone ? <Check size={14} /> : item.num}</span>
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mobile-quote-bar" data-testid="mobile-booking-bar">
        <div className="page-wrap mobile-quote-bar-inner">
          <div>
            <span className="mobile-bar-label">
              {servicesCatalog[quote.service].shortTitle} · {quote.beds}b/{quote.baths}ba
              {selectedSlot ? ` · ${selectedSlot}` : ''}
            </span>
            <strong className="serif" aria-live="polite" data-testid="mobile-booking-total">
              {money(totals.total)} <small>incl. GST</small>
            </strong>
          </div>
          <button type="button" className="btn btn-gold mobile-bar-btn focus-ring" onClick={jumpToSummary}>
            Summary <ArrowDown size={14} />
          </button>
        </div>
      </div>

      <section className="page-wrap booking-grid">
        <div className="booking-main" tabIndex={-1}>
          {stepError && (
            <div className="inline-alert" role="alert" data-testid="booking-error">
              {stepError}
            </div>
          )}

          {confirmedBooking ? (
            <div className="booking-card booking-confirmed" role="status" data-testid="booking-confirmation">
              <div className="confirmed-badge">
                <Check size={24} />
              </div>
              <p className="eyebrow">Simulated Booking Recorded · Local Tab Only</p>
              <h2 className="serif">Your demo booking is confirmed.</h2>
              <p className="confirmed-lede">
                Reference <strong>{confirmedBooking.referenceCode}</strong> has been saved to this browser tab’s local
                simulated store so the slot is marked reserved. No real appointment, email, or payment occurred.
              </p>

              <div className="confirmed-details">
                <div>
                  <span>Service package</span>
                  <strong>
                    {servicesCatalog[confirmedBooking.service].title} ({confirmedBooking.beds}{' '}
                    {confirmedBooking.service === 'commercial' ? 'zone' : 'bed'} / {confirmedBooking.baths}{' '}
                    {confirmedBooking.service === 'commercial' ? 'restroom' : 'bath'})
                  </strong>
                </div>
                <div>
                  <span>Date &amp; time (Mountain Time)</span>
                  <strong>
                    {formatHumanDate(confirmedBooking.date)} at {confirmedBooking.timeSlot}
                  </strong>
                </div>
                <div>
                  <span>Cadence</span>
                  <strong>
                    {frequencyOptions.find((f) => f.key === confirmedBooking.frequency)?.label || 'One-time'}
                  </strong>
                </div>
                <div>
                  <span>Demo postal area</span>
                  <strong>{confirmedBooking.postalCode} (Edmonton Demo)</strong>
                </div>
                <div>
                  <span>Illustrative total (incl. 5% GST)</span>
                  <strong className="serif">{money(confirmedBooking.totals.total)} CAD</strong>
                </div>
              </div>

              <div className="confirmed-actions">
                <button
                  type="button"
                  className="btn btn-gold focus-ring"
                  onClick={startAnotherBooking}
                  data-testid="book-another-btn"
                >
                  Book another sample slot <ArrowRight size={16} />
                </button>
                <Link href="/" className="btn btn-navy focus-ring">
                  Return to home
                </Link>
              </div>
            </div>
          ) : step === 1 ? (
            <div className="booking-card" data-testid="booking-panel-step-1">
              <div className="booking-card-head">
                <h2 className="serif">Choose Your Service Package</h2>
                <p>Select the illustrative Edmonton cleaning package that fits your space.</p>
              </div>

              <div className="package-list" role="group" aria-label="Cleaning service package">
                {serviceOrder.map((id) => {
                  const s = servicesCatalog[id];
                  const selected = quote.service === id;
                  return (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={selected}
                      className={`package-option focus-ring ${selected ? 'selected' : ''}`}
                      onClick={() => updateQuote({ ...quote, service: id })}
                      data-testid={`booking-package-${id}`}
                    >
                      <img src={s.photo} alt={s.alt} width="180" height="120" />
                      <div className="package-option-copy">
                        <strong>{s.title}</strong>
                        <p>{s.cardCopy}</p>
                        <small>Illustrative base · before 5% GST</small>
                      </div>
                      <div className="package-option-price">
                        <span className="package-radio-dot" aria-hidden="true">
                          {selected && <Check size={12} />}
                        </span>
                        <strong className="serif">{wholeDollar(pricing.serviceBases[id])}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="booking-subpanel">
                <h3>Size &amp; Optional Add-ons</h3>
                <div className="booking-counters">
                  <div className="counter-row">
                    <span>
                      {quote.service === 'commercial' ? 'Office zones / rooms' : 'Bedrooms'} <small>0–8</small>
                    </span>
                    <div className="counter">
                      <button
                        type="button"
                        className="focus-ring"
                        aria-label="Decrease bedrooms"
                        disabled={quote.beds === 0}
                        onClick={() => updateQuote({ ...quote, beds: Math.max(0, quote.beds - 1) })}
                        data-testid="booking-bedroom-minus"
                      >
                        <Minus size={15} />
                      </button>
                      <output aria-live="polite" data-testid="booking-bedroom-count">
                        {quote.beds}
                      </output>
                      <button
                        type="button"
                        className="focus-ring"
                        aria-label="Increase bedrooms"
                        disabled={quote.beds === 8}
                        onClick={() => updateQuote({ ...quote, beds: Math.min(8, quote.beds + 1) })}
                        data-testid="booking-bedroom-plus"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                  <div className="counter-row">
                    <span>
                      {quote.service === 'commercial' ? 'Restrooms' : 'Bathrooms'} <small>1–6</small>
                    </span>
                    <div className="counter">
                      <button
                        type="button"
                        className="focus-ring"
                        aria-label="Decrease bathrooms"
                        disabled={quote.baths === 1}
                        onClick={() => updateQuote({ ...quote, baths: Math.max(1, quote.baths - 1) })}
                        data-testid="booking-bathroom-minus"
                      >
                        <Minus size={15} />
                      </button>
                      <output aria-live="polite" data-testid="booking-bathroom-count">
                        {quote.baths}
                      </output>
                      <button
                        type="button"
                        className="focus-ring"
                        aria-label="Increase bathrooms"
                        disabled={quote.baths === 6}
                        onClick={() => updateQuote({ ...quote, baths: Math.min(6, quote.baths + 1) })}
                        data-testid="booking-bathroom-plus"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="addon-list">
                  {addOnOptions.map((a) => (
                    <label key={a.key} className="addon-option">
                      <input
                        type="checkbox"
                        checked={quote[a.key]}
                        onChange={(e) => updateQuote({ ...quote, [a.key]: e.target.checked })}
                        data-testid={`booking-addon-${a.key}`}
                      />
                      <span>{a.label}</span>
                      <small>+{money(pricing.addOns[a.key])}</small>
                    </label>
                  ))}
                </div>
              </div>

              <div className="recurring-banner" data-testid="recurring-banner">
                <div className="recurring-banner-top">
                  <div>
                    <strong className="serif">Make It Recurring &amp; Save</strong>
                    <p>Save 10%–20% on the cleaning portion with flexible simulated scheduling.</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Recurring cleaning"
                    aria-checked={quote.frequency !== 'once'}
                    className={`recurring-switch focus-ring ${quote.frequency !== 'once' ? 'on' : ''}`}
                    onClick={toggleRecurringBanner}
                    data-testid="recurring-toggle"
                  >
                    <span className="recurring-switch-label">
                      {quote.frequency !== 'once'
                        ? 'Recurring On'
                        : `Save ${Math.round(100 * frequencyOptions.find((f) => f.key === lastRecurringFreq)!.discount)}%`}
                    </span>
                    <span className="recurring-switch-knob" aria-hidden="true" />
                  </button>
                </div>
                <div className="recurring-pills" role="group" aria-label="Visit frequency">
                  {frequencyOptions.map((f) => (
                    <button
                      type="button"
                      key={f.key}
                      aria-pressed={quote.frequency === f.key}
                      className={`recurring-pill focus-ring ${quote.frequency === f.key ? 'selected' : ''}`}
                      onClick={() => updateQuote({ ...quote, frequency: f.key })}
                      data-testid={`booking-freq-${f.key}`}
                    >
                      <span>{f.label}</span>
                      {f.discount > 0 && <small>{Math.round(f.discount * 100)}% off</small>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="booking-step-footer">
                <Link href={`/quote?${quoteParams(quote)}`} className="text-link focus-ring">
                  Open detailed calculator
                </Link>
                <button
                  type="button"
                  className="btn btn-gold focus-ring"
                  onClick={() => goToStep(2)}
                  data-testid="booking-next-step-2"
                >
                  Select Date &amp; Time <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="booking-card" data-testid="booking-panel-step-2">
              <div className="booking-card-head">
                <h2 className="serif">Select a Date &amp; Time</h2>
                <p>Choose your preferred cleaning date and an available Mountain Time slot.</p>
              </div>

              <div className="calendar-slots-grid">
                <div className="calendar-box">
                  <div className="calendar-nav">
                    <button
                      type="button"
                      className="cal-nav-btn focus-ring"
                      aria-label="Previous month"
                      disabled={!canGoPrevMonth}
                      onClick={goPrevMonth}
                      data-testid="calendar-prev-month"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <strong className="serif" data-testid="calendar-month-label">
                      {monthHeading}
                    </strong>
                    <button
                      type="button"
                      className="cal-nav-btn focus-ring"
                      aria-label="Next month"
                      onClick={goNextMonth}
                      data-testid="calendar-next-month"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>

                  <div className="calendar-weekdays" aria-hidden="true">
                    {WEEKDAY_HEADERS.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>

                  <div className="calendar-days" role="group" aria-label={monthHeading}>
                    {monthCells.map((iso, idx) => {
                      if (!iso) return <span key={`empty-${idx}`} className="cal-empty" />;
                      const selectable = isDateSelectable(iso, today, schedules);
                      const slotsForDay = selectable ? getDaySlots(iso, bookings, today, schedules, hour) : [];
                      const openCount = slotsForDay.filter((s) => s.available).length;
                      const isLimited = selectable && openCount > 0 && openCount < slotsForDay.length;
                      const isFull = selectable && openCount === 0;
                      const isSelected = iso === selectedDate;
                      const dayNum = Number(iso.slice(-2));

                      return (
                        <button
                          type="button"
                          key={iso}
                          disabled={!selectable || isFull}
                          aria-pressed={isSelected}
                          aria-label={`${formatHumanDate(iso)}${!selectable ? ' (Closed or past)' : isFull ? ' (No remaining slots)' : isLimited ? ' (Limited availability)' : ' (Available)'}`}
                          className={`cal-day focus-ring ${isSelected ? 'selected' : ''} ${isLimited ? 'limited' : ''} ${!selectable || isFull ? 'disabled' : ''}`}
                          onClick={() => {
                            setSelectedDate(iso);
                            setStepError('');
                          }}
                          data-testid={`cal-day-${iso}`}
                        >
                          <span>{dayNum}</span>
                          {selectable && !isFull && <i className={`cal-dot ${isLimited ? 'limited' : 'open'}`} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="calendar-legend">
                    <span>
                      <i className="cal-dot open" /> Available
                    </span>
                    <span>
                      <i className="cal-dot limited" /> Limited
                    </span>
                    <span>
                      {schedules.some((d) => !d.enabled)
                        ? `Closed: ${schedules
                            .filter((d) => !d.enabled)
                            .map((d) => d.day)
                            .join(', ')}`
                        : 'Open daily'}
                    </span>
                  </div>
                </div>

                <div className="slots-box">
                  <div className="slots-head">
                    <Clock size={16} aria-hidden="true" />
                    <div>
                      <strong>Available Time Slots</strong>
                      <small>{formatHumanDate(selectedDate)} · Mountain Time</small>
                    </div>
                  </div>
                  <div className="slots-list" role="group" aria-label="Available time slots">
                    {daySlots.map((slot) => {
                      const isPicked = selectedSlot === slot.time;
                      return (
                        <button
                          type="button"
                          key={slot.time}
                          aria-pressed={isPicked}
                          disabled={!slot.available}
                          className={`slot-btn focus-ring ${isPicked ? 'selected' : ''} ${!slot.available ? 'booked' : ''}`}
                          onClick={() => {
                            setSelectedSlot(slot.time);
                            setStepError('');
                          }}
                          data-testid={`slot-${slot.time.replace(/[\s:]+/g, '-').toLowerCase()}`}
                        >
                          <span>{slot.time}</span>
                          {!slot.available && <small>{slot.reason === 'closed' ? 'Passed' : 'Reserved'}</small>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="booking-step-footer">
                <button
                  type="button"
                  className="btn btn-navy focus-ring"
                  onClick={() => goToStep(1)}
                  data-testid="booking-back-step-1"
                >
                  <ArrowLeft size={16} /> Back to Service
                </button>
                <button
                  type="button"
                  className="btn btn-gold focus-ring"
                  onClick={() => goToStep(3)}
                  data-testid="booking-next-step-3"
                >
                  Continue to Details <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <form
              className="booking-card"
              onSubmit={handleConfirm}
              onChange={() => setStepError('')}
              autoComplete="off"
              noValidate
              data-testid="booking-panel-step-3"
            >
              <div className="booking-card-head">
                <h2 className="serif">Your Details &amp; Demo Confirmation</h2>
                <p>{sessionNotice}</p>
              </div>

              <div className="booking-form-grid">
                <div>
                  <label htmlFor="book-name">Full name (demo)</label>
                  <input
                    id="book-name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Alex Demo"
                    maxLength={100}
                    autoComplete="off"
                    required
                    data-testid="booking-name"
                  />
                </div>
                <div>
                  <label htmlFor="book-email">Email address (demo)</label>
                  <input
                    id="book-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="alex@example.com"
                    maxLength={254}
                    autoComplete="off"
                    required
                    data-testid="booking-email"
                  />
                </div>
                <div>
                  <label htmlFor="book-postal">Edmonton-area postal code</label>
                  <input
                    id="book-postal"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="T5J 1N9"
                    maxLength={7}
                    autoComplete="off"
                    required
                    data-testid="booking-postal"
                  />
                  {postalHint && (
                    <small className={`postal-inline-hint ${postalHint.status}`}>{postalHint.message}</small>
                  )}
                </div>
                <div>
                  <label htmlFor="book-address">Neighbourhood / address label (optional)</label>
                  <input
                    id="book-address"
                    value={addressLabel}
                    onChange={(e) => setAddressLabel(e.target.value)}
                    placeholder="Oliver, Edmonton (Demo)"
                    maxLength={120}
                    data-testid="booking-address"
                  />
                </div>
              </div>

              <div className="booking-notes-field">
                <label htmlFor="book-notes">Access or cleaning notes (optional)</label>
                <textarea
                  id="book-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional demo note (e.g. fragrance-free preference)"
                  maxLength={300}
                  data-testid="booking-notes"
                />
              </div>

              <div className="booking-step-footer">
                <button
                  type="button"
                  className="btn btn-navy focus-ring"
                  onClick={() => goToStep(2)}
                  data-testid="booking-back-step-2"
                >
                  <ArrowLeft size={16} /> Back to Date &amp; Time
                </button>
                <button type="submit" className="btn btn-gold focus-ring" data-testid="booking-confirm-submit">
                  <Check size={16} /> Confirm Simulated Booking
                </button>
              </div>
            </form>
          )}
        </div>

        <aside
          id="booking-summary"
          className="estimate-card booking-summary-card"
          aria-label="Live itemized booking summary"
          data-testid="booking-summary"
        >
          <div className="estimate-head">
            <div>
              <p className="eyebrow">Your Booking</p>
              <h2 className="serif">Live Summary</h2>
            </div>
            <span className="estimate-mark">
              <Sparkles size={18} />
            </span>
          </div>

          <div className="booking-meta-rows">
            <div>
              <span>Service</span>
              <strong data-testid="summary-service">{servicesCatalog[quote.service].title}</strong>
            </div>
            <div>
              <span>Size</span>
              <strong>
                {quote.beds} {quote.service === 'commercial' ? 'zone' : 'bed'} / {quote.baths}{' '}
                {quote.service === 'commercial' ? 'restroom' : 'bath'}
              </strong>
            </div>
            <div>
              <span>Date</span>
              <strong data-testid="summary-date">
                {selectedDate ? formatHumanDate(selectedDate) : 'Select in Step 2'}
              </strong>
            </div>
            <div>
              <span>Time (MT)</span>
              <strong data-testid="summary-time">
                {confirmedBooking?.timeSlot || selectedSlot || 'Select in Step 2'}
              </strong>
            </div>
            <div>
              <span>Frequency</span>
              <strong data-testid="summary-frequency">{activeFreqLabel}</strong>
            </div>
          </div>

          <div className="estimate-lines">
            <div>
              <span>Cleaning portion</span>
              <strong data-testid="summary-cleaning">{money(totals.cleaning)}</strong>
            </div>
            {totals.discount > 0 && (
              <div className="discount-line">
                <span>{activeFreqLabel} discount</span>
                <strong data-testid="summary-discount">−{money(totals.discount)}</strong>
              </div>
            )}
            {addOnOptions
              .filter((a) => quote[a.key])
              .map((a) => (
                <div key={a.key}>
                  <span>{a.label}</span>
                  <strong>{money(pricing.addOns[a.key])}</strong>
                </div>
              ))}
            <div className="estimate-rule" />
            <div>
              <span>Pre-tax</span>
              <strong data-testid="summary-pretax">{money(totals.pretax)}</strong>
            </div>
            <div>
              <span>Alberta GST · 5%</span>
              <strong data-testid="summary-gst">{money(totals.gst)}</strong>
            </div>
          </div>

          <div className="estimate-total">
            <span>Illustrative total</span>
            <strong aria-live="polite" aria-atomic="true" data-testid="booking-total">
              {money(totals.total)}
            </strong>
            <small>CAD · incl. 5% GST · simulated demo</small>
          </div>
          <EstimatePrint quote={quote} pricing={pricing} />

          <div className="assumption-box">
            <strong>Fictional Portfolio Demo</strong>
            <p>
              Matches the interactive quote calculator rates exactly. Bookings stay in this browser tab only and are
              never transmitted to a server.
            </p>
          </div>
        </aside>
      </section>

      <section className="navy-concept-strip" aria-label="Booking demo highlights">
        <div className="page-wrap navy-strip-inner">
          <div className="navy-strip-item">
            <ReceiptText size={15} aria-hidden="true" />
            <span>Clear Upfront Illustrative Rates</span>
          </div>
          <span className="navy-strip-sep" aria-hidden="true" />
          <div className="navy-strip-item">
            <CalendarDays size={15} aria-hidden="true" />
            <span>Flexible Demo Scheduling (Mountain Time)</span>
          </div>
          <span className="navy-strip-sep" aria-hidden="true" />
          <div className="navy-strip-item">
            <Leaf size={15} aria-hidden="true" />
            <span>Eco-Minded Concept · Edmonton, AB</span>
          </div>
        </div>
      </section>
    </Shell>
  );
}
