import { useEdmonton } from '@/lib/use-edmonton';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Inbox,
  LayoutDashboard,
  MapPin,
  Menu,
  RotateCcw,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { sessionNotice, BrandLeaves, Meta } from '@/components/Shell';
import { serviceOrder, servicesCatalog } from '@/lib/catalog';
import {
  BOOKING_STATUS_ORDER,
  defaultDaySchedules,
  formatHourLabel,
  formatHumanDate,
  getMonthGrid,
  loadSimulatedBookings,
  parseIsoDate,
  saveSimulatedBookings,
  slotHour,
  updateBookingStatus,
  type BookingStatus,
  type DaySchedule,
  type SimulatedBooking,
} from '@/lib/booking-store';
import {
  buildRevenueSeries,
  classifyEdmontonZone,
  clonePricing,
  computeDashboardMetrics,
  loadDaySchedules,
  loadPricingSettings,
  loadSimulatedQuoteRequests,
  resetAllDemoData,
  saveDaySchedules,
  savePricingSettings,
  saveSimulatedQuoteRequests,
  updateQuoteRequestStatus,
  type EdmontonZoneId,
  type QuoteRequestStatus,
  type RevenueRange,
  type SimulatedQuoteRequest,
} from '@/lib/owner-store';
import {
  addOnOptions,
  defaultPricingSettings,
  frequencyOptions,
  money,
  type AddOnKey,
  type PricingSettings,
  type Service,
} from '@/lib/quote';

type DashboardSection = 'overview' | 'appointments' | 'revenue' | 'inquiries' | 'settings' | 'coverage';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const OPEN_HOUR_CHOICES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const CLOSE_HOUR_CHOICES = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const EDMONTON_ZONES: {
  id: EdmontonZoneId;
  name: string;
  prefixes: string;
  cx: number;
  cy: number;
  neighbourhoods: string;
}[] = [
  {
    id: 'st-albert',
    name: 'St. Albert',
    prefixes: 'T8N',
    cx: 158,
    cy: 76,
    neighbourhoods: 'Sturgeon Heights, Grandin, Erin Ridge',
  },
  {
    id: 'edmonton-t5',
    name: 'Central & North Edmonton',
    prefixes: 'T5',
    cx: 222,
    cy: 152,
    neighbourhoods: 'Oliver, Glenora, Downtown, Westmount',
  },
  {
    id: 'edmonton-t6',
    name: 'South & West Edmonton',
    prefixes: 'T6',
    cx: 214,
    cy: 234,
    neighbourhoods: 'Garneau, Old Strathcona, Riverbend, Windermere',
  },
  {
    id: 'sherwood-park',
    name: 'Sherwood Park',
    prefixes: 'T8A–T8C',
    cx: 356,
    cy: 178,
    neighbourhoods: 'Emerald Hills, Broadmoor, Glen Allan',
  },
];

function statusTone(status: BookingStatus | QuoteRequestStatus): string {
  switch (status) {
    case 'Completed':
    case 'Converted':
      return 'tone-success';
    case 'In Progress':
    case 'Quoted':
      return 'tone-gold';
    case 'Confirmed':
    case 'New':
      return 'tone-navy';
    case 'Cancelled':
    case 'Archived':
      return 'tone-muted';
    default:
      return 'tone-cream';
  }
}

export function OwnerDashboard() {
  const { today } = useEdmonton();
  const [section, setSection] = useState<DashboardSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [bookings, setBookings] = useState<SimulatedBooking[]>(() => loadSimulatedBookings(today));
  const [inquiries, setInquiries] = useState<SimulatedQuoteRequest[]>(() => loadSimulatedQuoteRequests(today));
  const [schedules, setSchedules] = useState<DaySchedule[]>(() => loadDaySchedules());

  // Calendar & detail state
  const todayDate = parseIsoDate(today) || new Date();
  const [viewYear, setViewYear] = useState(todayDate.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getUTCMonth());
  const [selectedCalDate, setSelectedCalDate] = useState<string>(today);
  const [selectedBookingId, setSelectedBookingId] = useState<string>(() => {
    const initial = loadSimulatedBookings(today);
    return initial.find((b) => b.date === today)?.id || initial[0]?.id || '';
  });

  // Revenue filter
  const [revenueRange, setRevenueRange] = useState<RevenueRange>('all');

  // Quote request filter
  const [inquiryFilter, setInquiryFilter] = useState<'All' | QuoteRequestStatus>('All');

  // Editable settings drafts
  const [pricingDraft, setPricingDraft] = useState<PricingSettings>(() => clonePricing(loadPricingSettings()));
  const [pricingMessage, setPricingMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [hoursDraft, setHoursDraft] = useState<DaySchedule[]>(() => loadDaySchedules().map((d) => ({ ...d })));
  const [hoursMessage, setHoursMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Interactive Edmonton map selection
  const [activeZone, setActiveZone] = useState<EdmontonZoneId>('edmonton-t5');

  // Reset confirmation state
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  useEffect(() => {
    if (!confirmResetOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') document.querySelector<HTMLButtonElement>('.owner-cancel-btn')?.click();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [confirmResetOpen]);
  const [statusError, setStatusError] = useState('');
  useEffect(() => {
    setStatusError('');
  }, [selectedCalDate, selectedBookingId, section]);
  useEffect(() => {
    document.getElementById('owner-main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [section]);
  const [resetNotice, setResetNotice] = useState('');

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
        document.querySelector<HTMLButtonElement>('.owner-mobile-bar button')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileNavOpen]);

  const metrics = useMemo(() => computeDashboardMetrics(bookings, inquiries, today), [bookings, inquiries, today]);
  const revenueData = useMemo(() => buildRevenueSeries(bookings, revenueRange, today), [bookings, revenueRange, today]);
  const monthCells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const todaysAppointments = useMemo(
    () => bookings.filter((b) => b.date === today).sort((a, b) => slotHour(a.timeSlot) - slotHour(b.timeSlot)),
    [bookings, today],
  );

  const selectedDateBookings = useMemo(
    () =>
      bookings.filter((b) => b.date === selectedCalDate).sort((a, b) => slotHour(a.timeSlot) - slotHour(b.timeSlot)),
    [bookings, selectedCalDate],
  );

  const selectedBooking = useMemo(
    () => selectedDateBookings.find((b) => b.id === selectedBookingId) || selectedDateBookings[0] || null,
    [bookings, selectedBookingId, selectedDateBookings],
  );

  const filteredInquiries = useMemo(() => {
    if (inquiryFilter === 'All') return inquiries;
    return inquiries.filter((i) => i.status === inquiryFilter);
  }, [inquiries, inquiryFilter]);

  const zoneStats = useMemo(() => {
    const map: Record<EdmontonZoneId, { count: number; revenue: number }> = {
      'edmonton-t5': { count: 0, revenue: 0 },
      'edmonton-t6': { count: 0, revenue: 0 },
      'sherwood-park': { count: 0, revenue: 0 },
      'st-albert': { count: 0, revenue: 0 },
    };
    for (const b of bookings) {
      if (b.status === 'Cancelled') continue;
      const z = classifyEdmontonZone(b.postalCode);
      map[z].count += 1;
      map[z].revenue = Math.round((map[z].revenue + b.totals.total) * 100) / 100;
    }
    return map;
  }, [bookings]);

  const bookingsCountByDate = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of bookings) {
      if (b.status === 'Cancelled') continue;
      counts.set(b.date, (counts.get(b.date) || 0) + 1);
    }
    return counts;
  }, [bookings]);

  function handleBookingStatusChange(bookingId: string, nextStatus: BookingStatus) {
    try {
      const next = updateBookingStatus(loadSimulatedBookings(), bookingId, nextStatus, loadDaySchedules());
      if (!saveSimulatedBookings(next)) throw new Error('Unable to save appointment status. Enable session storage.');
      setBookings(next);
      setStatusError('');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Status change failed.');
    }
  }

  function handleInquiryStatusChange(id: string, nextStatus: QuoteRequestStatus) {
    const next = updateQuoteRequestStatus(inquiries, id, nextStatus);
    if (!saveSimulatedQuoteRequests(next)) {
      setStatusError('Unable to save inquiry. Enable session storage.');
      return;
    }
    setStatusError('');
    setInquiries(next);
  }

  function handlePricingSave(e: FormEvent) {
    e.preventDefault();
    const res = savePricingSettings(pricingDraft);
    if (!res.ok) {
      setPricingMessage({ kind: 'err', text: res.error });
      return;
    }
    setPricingMessage({
      kind: 'ok',
      text: 'Simulated rates saved — /quote and /book now reflect these rates. Existing reservation snapshots are unchanged.',
    });
  }

  function handleRestorePricingDefaults() {
    const clean = clonePricing(defaultPricingSettings);
    if (!savePricingSettings(clean).ok) {
      setPricingMessage({ kind: 'err', text: 'Cannot restore. Enable session storage.' });
      return;
    }
    setPricingDraft(clean);
    setPricingMessage({
      kind: 'ok',
      text: 'Restored default CAD rates: Residential $149, Commercial $219, Deep Cleaning $229, Move-In / Move-Out $279.',
    });
  }

  function handleHoursSave(e: FormEvent) {
    e.preventDefault();
    const res = saveDaySchedules(hoursDraft);
    if (!res.ok) {
      setHoursMessage({ kind: 'err', text: res.error });
      return;
    }
    const clean = hoursDraft.map((d) => ({ ...d }));
    setSchedules(clean);
    setHoursMessage({
      kind: 'ok',
      text: 'Simulated business hours saved — /book calendar open days and Mountain Time slots are now synchronized.',
    });
  }

  function handleRestoreHoursDefaults() {
    const clean = defaultDaySchedules.map((d) => ({ ...d }));
    if (!saveDaySchedules(clean).ok) {
      setHoursMessage({ kind: 'err', text: 'Cannot restore. Enable session storage.' });
      return;
    }
    setHoursDraft(clean);
    setSchedules(clean);
    setHoursMessage({
      kind: 'ok',
      text: 'Restored default Edmonton operating hours (Mon–Fri 8 AM–6 PM, Sat 9 AM–4 PM, Sun closed).',
    });
  }

  function handleConfirmResetDemo() {
    let fresh;
    try {
      fresh = resetAllDemoData(today);
    } catch {
      setStatusError('Reset incomplete. Check browser session storage and reload.');
      return;
    }
    setStatusError('');
    setInquiryFilter('All');
    setRevenueRange('all');
    setMobileNavOpen(false);
    setViewMonth(todayDate.getUTCMonth());
    setViewYear(todayDate.getUTCFullYear());
    setBookings(fresh.bookings);
    setInquiries(fresh.inquiries);
    setPricingDraft(clonePricing(fresh.pricing));
    setSchedules(fresh.schedules);
    setHoursDraft(fresh.schedules.map((d) => ({ ...d })));
    setSelectedCalDate(today);
    setSelectedBookingId(fresh.bookings.find((b) => b.date === today)?.id || '');
    setPricingMessage(null);
    setHoursMessage(null);
    setConfirmResetOpen(false);
    setResetNotice('Demo session reset to fictional Edmonton sample records and default rates.');
  }

  function goPrevMonth() {
    setSelectedCalDate(new Date(Date.UTC(viewYear, viewMonth - 1, 1)).toISOString().slice(0, 10));
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    setSelectedCalDate(new Date(Date.UTC(viewYear, viewMonth + 1, 1)).toISOString().slice(0, 10));
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function inspectBooking(b: SimulatedBooking) {
    setSelectedCalDate(b.date);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.owner-detail-panel')?.focus());
    setSelectedBookingId(b.id);
    const dt = parseIsoDate(b.date);
    if (dt) {
      setViewYear(dt.getUTCFullYear());
      setViewMonth(dt.getUTCMonth());
    }
    if (section !== 'appointments') {
      setSection('appointments');
    }
  }

  const monthHeading = new Date(Date.UTC(viewYear, viewMonth, 1, 12)).toLocaleDateString('en-CA', {
    timeZone: 'America/Edmonton',
    month: 'long',
    year: 'numeric',
  });

  const navItems: { id: DashboardSection; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays, badge: metrics.totalActiveAppointments },
    { id: 'revenue', label: 'Revenue', icon: BarChart3 },
    { id: 'inquiries', label: 'Quote Requests', icon: Inbox, badge: metrics.pendingInquiries || undefined },
    { id: 'settings', label: 'Pricing & Hours', icon: Sliders },
    { id: 'coverage', label: 'Service Area', icon: MapPin },
  ];

  // Display order Mon..Sat..Sun for business hours editor
  const orderedHoursIndices = [1, 2, 3, 4, 5, 6, 0];

  const showOverviewOr = (target: DashboardSection) => section === 'overview' || section === target;
  const activeZoneMeta = EDMONTON_ZONES.find((z) => z.id === activeZone) || EDMONTON_ZONES[0];

  return (
    <div className="owner-app" data-testid="owner-dashboard">
      <Meta
        title="Simulated Owner Dashboard (Demo)"
        description="Simulated business owner dashboard for Pristine & Co., a fictional Edmonton, Alberta cleaning portfolio concept. Local session only; no authentication, payments, or real data."
      />
      <a className="skip-link" href="#owner-main">
        Skip to dashboard content
      </a>

      <aside className="concept-bar owner-concept-bar" role="note" data-testid="owner-demo-disclosure">
        Simulated Owner View · Fictional Edmonton, Alberta demo · Local browser session only · Fictional inputs only ·
        No login or payments
      </aside>

      <div className="owner-mobile-bar">
        <Link href="/" className="brand focus-ring">
          <BrandLeaves size={24} />
          <span className="brand-stack">
            <span className="brand-wordmark serif">
              Pristine <i>&amp;</i> Co.
            </span>
            <span className="brand-sub">Owner Demo</span>
          </span>
        </Link>
        <button
          type="button"
          className="menu-toggle focus-ring"
          aria-label={mobileNavOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
          aria-expanded={mobileNavOpen}
          aria-controls="owner-sidebar"
          onClick={() => setMobileNavOpen((v) => !v)}
          data-testid="owner-mobile-menu-toggle"
        >
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className="owner-shell">
        <aside
          id="owner-sidebar"
          className={`owner-sidebar ${mobileNavOpen ? 'open' : ''}`}
          aria-label="Owner dashboard navigation"
        >
          <div className="owner-sidebar-brand">
            <Link href="/" className="brand focus-ring">
              <BrandLeaves size={28} />
              <span className="brand-stack">
                <span className="brand-wordmark serif">
                  Pristine <i>&amp;</i> Co.
                </span>
                <span className="brand-sub">Edmonton · Demo</span>
              </span>
            </Link>
            <span className="owner-role-pill">
              <Sparkles size={12} aria-hidden="true" /> Simulated Owner
            </span>
          </div>

          <nav className="owner-nav" aria-label="Dashboard sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`owner-nav-btn focus-ring ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  data-testid={`owner-nav-${item.id}`}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && <em className="owner-nav-badge">{item.badge}</em>}
                </button>
              );
            })}
          </nav>

          <div className="owner-sidebar-links">
            <p className="owner-sidebar-label">Public Concept Views</p>
            <Link href="/book" className="owner-ext-link focus-ring" data-testid="owner-link-book">
              <span>Customer Booking Flow</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/quote" className="owner-ext-link focus-ring" data-testid="owner-link-quote">
              <span>Quote Calculator</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/" className="owner-ext-link focus-ring" data-testid="owner-link-home">
              <span>Public Homepage</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="owner-sidebar-foot">
            {!confirmResetOpen ? (
              <button
                type="button"
                className="owner-reset-trigger focus-ring"
                onClick={() => {
                  setConfirmResetOpen(true);
                  setResetNotice('');
                }}
                data-testid="owner-reset-trigger"
              >
                <RotateCcw size={15} aria-hidden="true" /> Reset Demo Data
              </button>
            ) : (
              <div
                className="owner-reset-confirm"
                role="group"
                aria-label="Confirm demo reset"
                data-testid="owner-reset-confirm"
              >
                <p>Clear all entered bookings, drafts, inquiries and settings in this tab and restore sample data?</p>
                <div className="owner-reset-actions">
                  <button
                    type="button"
                    className="btn btn-gold owner-sm-btn focus-ring"
                    onClick={handleConfirmResetDemo}
                    data-testid="owner-reset-confirm-btn"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    className="owner-cancel-btn focus-ring"
                    onClick={() => {
                      setConfirmResetOpen(false);
                      requestAnimationFrame(() =>
                        document.querySelector<HTMLButtonElement>('.owner-reset-trigger')?.focus(),
                      );
                    }}
                    autoFocus
                    data-testid="owner-reset-cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            <p className="owner-sidebar-disclaimer">
              Portfolio demo by{' '}
              <a href="https://elitedigitalstudio.ca" target="_blank" rel="noopener noreferrer" className="focus-ring">
                Elite Digital Studio
              </a>
              . Not a production admin system.
            </p>
          </div>
        </aside>

        <main id="owner-main" tabIndex={-1} className="owner-main">
          <header className="owner-topbar">
            <div>
              <p className="eyebrow">Edmonton, Alberta · Local Simulated Operations</p>
              <h1 className="serif">
                {section === 'overview'
                  ? 'Operations Overview'
                  : section === 'appointments'
                    ? 'Schedule & Appointments'
                    : section === 'revenue'
                      ? 'Revenue Overview (CAD)'
                      : section === 'inquiries'
                        ? 'Incoming Quote Requests'
                        : section === 'settings'
                          ? 'Service Pricing & Business Hours'
                          : 'Edmonton Service Area'}
              </h1>
            </div>
            <div className="owner-topbar-meta">
              <span className="owner-today-pill">
                <CalendarDays size={15} aria-hidden="true" />
                {formatHumanDate(today)} · MT
              </span>
              <Link href="/book" className="btn btn-gold owner-sm-btn focus-ring">
                Test Booking <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </header>

          {statusError && (
            <div className="owner-status-banner err owner-error" role="alert">
              {statusError}
              <button onClick={() => setStatusError('')} aria-label="Dismiss error">
                <X size={18} />
              </button>
            </div>
          )}
          {resetNotice && (
            <div className="owner-status-banner ok" role="status" data-testid="owner-reset-notice">
              <Check size={16} aria-hidden="true" />
              <span>{resetNotice}</span>
            </div>
          )}

          {/* KPI Strip — Always visible on Overview, compact context */}
          <section className="owner-kpi-grid" aria-label="Simulated key metrics" data-testid="owner-kpi-grid">
            <article className="owner-kpi-card" data-testid="kpi-appointments">
              <div className="owner-kpi-head">
                <span>Appointments</span>
                <CalendarDays size={17} aria-hidden="true" />
              </div>
              <strong className="serif" data-testid="kpi-appointments-value">
                {metrics.totalActiveAppointments}
              </strong>
              <p>
                Excludes cancellations · {metrics.todayCount} today · {metrics.upcomingCount} upcoming ·{' '}
                {metrics.completedCount} completed
              </p>
            </article>

            <article className="owner-kpi-card" data-testid="kpi-booked-revenue">
              <div className="owner-kpi-head">
                <span>Booked Revenue</span>
                <DollarSign size={17} aria-hidden="true" />
              </div>
              <strong className="serif" data-testid="kpi-booked-value">
                {money(metrics.bookedRevenue)}
              </strong>
              <p>CAD incl. 5% GST · All non-cancelled visits</p>
            </article>

            <article className="owner-kpi-card accent" data-testid="kpi-collected-revenue">
              <div className="owner-kpi-head">
                <span>Collected Revenue</span>
                <Check size={17} aria-hidden="true" />
              </div>
              <strong className="serif" data-testid="kpi-collected-value">
                {money(metrics.collectedRevenue)}
              </strong>
              <p>Completed visits only · Simulated, no real payments</p>
            </article>

            <article className="owner-kpi-card" data-testid="kpi-inquiries">
              <div className="owner-kpi-head">
                <span>Incoming Quote Requests</span>
                <Inbox size={17} aria-hidden="true" />
              </div>
              <strong className="serif" data-testid="kpi-inquiries-value">
                {metrics.pendingInquiries} <small>new</small>
              </strong>
              <p>{metrics.totalInquiries} total inquiries in this browser session</p>
            </article>
          </section>

          {/* Today's Appointments + Revenue Chart (Overview) */}
          {showOverviewOr('revenue') && (
            <section
              className={`owner-two-col ${section === 'revenue' ? 'single-col' : ''}`}
              aria-label="Today and revenue overview"
            >
              {section === 'overview' && (
                <article className="owner-card" data-testid="today-appointments-card">
                  <div className="owner-card-head">
                    <div>
                      <p className="eyebrow">Today’s Schedule · {formatHumanDate(today)}</p>
                      <h2 className="serif">Today’s Appointments</h2>
                    </div>
                    <button type="button" className="text-link focus-ring" onClick={() => setSection('appointments')}>
                      Full calendar
                    </button>
                  </div>

                  {todaysAppointments.length === 0 ? (
                    <div className="owner-empty" data-testid="today-empty">
                      <CalendarDays size={22} aria-hidden="true" />
                      <strong>No simulated appointments scheduled for today.</strong>
                      <p>Create a sample reservation on /book or inspect upcoming dates on the calendar.</p>
                    </div>
                  ) : (
                    <ul className="owner-today-list">
                      {todaysAppointments.map((b) => (
                        <li key={b.id} className="owner-today-item" data-testid={`today-booking-${b.referenceCode}`}>
                          <div className="owner-today-time">
                            <Clock size={14} aria-hidden="true" />
                            <span>{b.timeSlot}</span>
                          </div>
                          <div className="owner-today-body">
                            <div className="owner-today-title">
                              <strong>{b.customerName}</strong>
                              <span className={`owner-pill ${statusTone(b.status)}`}>{b.status}</span>
                            </div>
                            <p>
                              {servicesCatalog[b.service].shortTitle} · {b.postalCode} ·{' '}
                              <strong>{money(b.totals.total)} CAD</strong>
                            </p>
                          </div>
                          <div className="owner-today-actions">
                            <label className="sr-only" htmlFor={`today-status-${b.id}`}>
                              Status for {b.customerName}
                            </label>
                            <select
                              id={`today-status-${b.id}`}
                              className="owner-select focus-ring"
                              value={b.status}
                              onChange={(e) => handleBookingStatusChange(b.id, e.target.value as BookingStatus)}
                              data-testid={`today-status-select-${b.referenceCode}`}
                            >
                              {BOOKING_STATUS_ORDER.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="owner-ghost-btn focus-ring"
                              onClick={() => inspectBooking(b)}
                            >
                              Details
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              )}

              <article className="owner-card" data-testid="revenue-chart-card">
                <div className="owner-card-head">
                  <div>
                    <p className="eyebrow">Simulated CAD Totals · Incl. 5% GST</p>
                    <h2 className="serif">Booked vs. Collected Revenue</h2>
                  </div>
                  <div className="owner-filter-group" role="group" aria-label="Revenue date filter">
                    {(
                      [
                        { key: '7d', label: 'Last 7 days' },
                        { key: '30d', label: 'Last 30 days' },
                        { key: 'all', label: 'All dates' },
                      ] as { key: RevenueRange; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        className={`owner-filter-btn focus-ring ${revenueRange === opt.key ? 'active' : ''}`}
                        aria-pressed={revenueRange === opt.key}
                        onClick={() => setRevenueRange(opt.key)}
                        data-testid={`revenue-filter-${opt.key}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="owner-card-desc" aria-live="polite">
                  Visit dates · Edmonton MT ·{' '}
                  {revenueRange === 'all'
                    ? 'Past, today and upcoming'
                    : `${formatHumanDate(revenueData.minDate)} – ${formatHumanDate(today)} (including today)`}
                </p>
                <div className="owner-rev-totals">
                  <div>
                    <span className="rev-swatch navy" />
                    <span>Booked in range</span>
                    <strong data-testid="revenue-range-booked">{money(revenueData.bookedTotal)} CAD</strong>
                  </div>
                  <div>
                    <span className="rev-swatch gold" />
                    <span>Collected (Completed only)</span>
                    <strong data-testid="revenue-range-collected">{money(revenueData.collectedTotal)} CAD</strong>
                  </div>
                </div>

                {revenueData.points.length === 0 ? (
                  <div className="owner-empty">
                    <BarChart3 size={22} aria-hidden="true" />
                    <strong>No active bookings in this date window.</strong>
                    <p>Switch to All dates or schedule a sample visit to see simulated CAD totals.</p>
                  </div>
                ) : (
                  <>
                    <details>
                      <summary>Daily totals (CAD)</summary>
                      {revenueData.points.map((p) => (
                        <p key={p.date}>
                          {formatHumanDate(p.date)}: booked {money(p.booked)}, simulated collected {money(p.collected)}
                        </p>
                      ))}
                    </details>
                    <div className="owner-chart-wrap" data-testid="revenue-chart-canvas">
                      <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={revenueData.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5ddcc" vertical={false} />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: '#424f61', fontSize: 12 }}
                            axisLine={{ stroke: '#dfd6c3' }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#424f61', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `$${v}`}
                            width={58}
                          />
                          <Tooltip
                            isAnimationActive={false}
                            formatter={(value: number, name: string) => [
                              `${money(Number(value))} CAD`,
                              name === 'booked' ? 'Booked (Active)' : 'Collected (Completed)',
                            ]}
                            contentStyle={{
                              backgroundColor: '#fffdf8',
                              border: '1px solid #dfd6c3',
                              borderRadius: '12px',
                              color: '#142236',
                              fontSize: '13px',
                            }}
                          />
                          <Bar
                            isAnimationActive={false}
                            dataKey="booked"
                            name="booked"
                            fill="#16263f"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={32}
                          />
                          <Bar
                            isAnimationActive={false}
                            dataKey="collected"
                            name="collected"
                            fill="#d4b270"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={32}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}
              </article>
            </section>
          )}

          {/* Interactive Calendar & Appointment Detail Management */}
          {showOverviewOr('appointments') && (
            <section
              className="owner-card"
              aria-label="Interactive schedule and appointment details"
              data-testid="owner-calendar-section"
            >
              <div className="owner-card-head">
                <div>
                  <p className="eyebrow">Interactive Schedule · Syncs With /book Availability</p>
                  <h2 className="serif">Calendar &amp; Appointment Management</h2>
                </div>
                <span className="owner-hint-chip">Cancelling a visit frees its Mountain Time slot on /book</span>
              </div>

              <div className="owner-cal-layout">
                <div className="owner-cal-panel">
                  <div className="calendar-nav">
                    <button
                      type="button"
                      className="cal-nav-btn focus-ring"
                      aria-label="Previous month"
                      onClick={goPrevMonth}
                      data-testid="owner-cal-prev"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <strong className="serif" data-testid="owner-cal-month">
                      {monthHeading}
                    </strong>
                    <button
                      type="button"
                      className="cal-nav-btn focus-ring"
                      aria-label="Next month"
                      onClick={goNextMonth}
                      data-testid="owner-cal-next"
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
                      const dt = parseIsoDate(iso);
                      const sched = dt ? schedules.find((s) => s.dayIndex === dt.getUTCDay()) : null;
                      const isClosedDay = !sched?.enabled;
                      const activeCount = bookingsCountByDate.get(iso) || 0;
                      const isSelected = iso === selectedCalDate;
                      const isToday = iso === today;
                      const dayNum = Number(iso.slice(-2));

                      return (
                        <button
                          key={iso}
                          type="button"
                          aria-pressed={isSelected}
                          className={`owner-cal-day focus-ring ${isSelected ? 'selected' : ''} ${isToday ? 'is-today' : ''} ${isClosedDay ? 'closed-day' : ''}`}
                          onClick={() => {
                            setSelectedCalDate(iso);
                            const firstForDay = bookings.find((b) => b.date === iso);
                            setSelectedBookingId(firstForDay?.id || '');
                          }}
                          data-testid={`owner-cal-day-${iso}`}
                        >
                          <span>{dayNum}</span>
                          <span className="sr-only">
                            {formatHumanDate(iso)}
                            {isClosedDay ? ', closed day' : ''}
                          </span>
                          {activeCount > 0 && (
                            <em className="owner-cal-count">
                              {activeCount}
                              <span className="sr-only"> non-cancelled appointments</span>
                            </em>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="owner-day-list">
                    <p className="owner-day-list-title">
                      {formatHumanDate(selectedCalDate)} ({selectedDateBookings.length} records including cancellations)
                    </p>
                    {selectedDateBookings.length === 0 ? (
                      <p className="owner-day-empty">No simulated appointments on this date.</p>
                    ) : (
                      <ul>
                        {selectedDateBookings.map((b) => (
                          <li key={b.id}>
                            <button
                              type="button"
                              className={`owner-day-item focus-ring ${selectedBooking?.id === b.id ? 'active' : ''}`}
                              onClick={() => setSelectedBookingId(b.id)}
                              data-testid={`owner-booking-row-${b.referenceCode}`}
                            >
                              <span>
                                <strong>{b.timeSlot}</strong> · {b.customerName}
                              </span>
                              <span className={`owner-pill ${statusTone(b.status)}`}>{b.status}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="owner-detail-panel" tabIndex={-1} data-testid="owner-appointment-detail">
                  {!selectedBooking ? (
                    <div className="owner-empty">
                      <CalendarDays size={22} aria-hidden="true" />
                      <strong>Select a simulated appointment to inspect.</strong>
                      <p>Pick a highlighted date on the calendar or click Details on any visit.</p>
                    </div>
                  ) : (
                    <>
                      <div className="owner-detail-head">
                        <div>
                          <p className="eyebrow">
                            {selectedBooking.referenceCode} ·{' '}
                            {selectedBooking.isSeedDemo ? 'Seeded Sample' : 'Session Booking'}
                          </p>
                          <h3 className="serif">{selectedBooking.customerName}</h3>
                        </div>
                        <span
                          className={`owner-pill ${statusTone(selectedBooking.status)}`}
                          data-testid="detail-status-badge"
                        >
                          {selectedBooking.status}
                        </span>
                      </div>

                      <dl className="owner-detail-grid">
                        <div>
                          <dt>Service package</dt>
                          <dd>
                            {servicesCatalog[selectedBooking.service].title} ({selectedBooking.beds}{' '}
                            {selectedBooking.service === 'commercial' ? 'zone' : 'bed'} / {selectedBooking.baths}{' '}
                            {selectedBooking.service === 'commercial' ? 'restroom' : 'bath'})
                          </dd>
                        </div>
                        <div>
                          <dt>Schedule (MT)</dt>
                          <dd>
                            {formatHumanDate(selectedBooking.date)} at {selectedBooking.timeSlot}
                          </dd>
                        </div>
                        <div>
                          <dt>Cadence</dt>
                          <dd>
                            {frequencyOptions.find((f) => f.key === selectedBooking.frequency)?.label || 'One-time'}
                          </dd>
                        </div>
                        <div>
                          <dt>Edmonton area</dt>
                          <dd>
                            {selectedBooking.addressLabel} · {selectedBooking.postalCode}
                          </dd>
                        </div>
                        <div>
                          <dt>Demo email</dt>
                          <dd>{selectedBooking.customerEmail}</dd>
                        </div>
                        <div>
                          <dt>Notes</dt>
                          <dd>{selectedBooking.notes || 'None provided'}</dd>
                        </div>
                      </dl>

                      <div className="owner-snapshot-box" data-testid="detail-price-snapshot">
                        <div className="owner-snapshot-head">
                          <strong>Locked Price Snapshot (CAD)</strong>
                          <small>Unchanged if service rates are edited later</small>
                        </div>
                        <div className="owner-snapshot-lines">
                          <div>
                            <span>Cleaning</span>
                            <span>{money(selectedBooking.totals.cleaning)}</span>
                          </div>
                          {selectedBooking.totals.discount > 0 && (
                            <div className="discount">
                              <span>Recurring discount</span>
                              <span>−{money(selectedBooking.totals.discount)}</span>
                            </div>
                          )}
                          {selectedBooking.totals.extras > 0 && (
                            <div>
                              <span>Add-ons</span>
                              <span>{money(selectedBooking.totals.extras)}</span>
                            </div>
                          )}
                          <div>
                            <span>5% Alberta GST</span>
                            <span>{money(selectedBooking.totals.gst)}</span>
                          </div>
                          <div className="total">
                            <span>Snapshot Total</span>
                            <strong className="serif" data-testid="detail-snapshot-total">
                              {money(selectedBooking.totals.total)} CAD
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="owner-status-controls">
                        <p className="owner-status-label">Update simulated status</p>
                        <div className="owner-status-btns" role="group" aria-label="Change booking status">
                          {BOOKING_STATUS_ORDER.map((st) => (
                            <button
                              key={st}
                              type="button"
                              className={`owner-status-btn focus-ring ${selectedBooking.status === st ? 'active' : ''}`}
                              aria-pressed={selectedBooking.status === st}
                              onClick={() => handleBookingStatusChange(selectedBooking.id, st)}
                              data-testid={`detail-set-status-${st.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Incoming Quote Requests */}
          {showOverviewOr('inquiries') && (
            <section className="owner-card" aria-label="Incoming quote requests" data-testid="owner-inquiries-section">
              <div className="owner-card-head">
                <div>
                  <p className="eyebrow">Synced From /quote Simulated Inquiry Form</p>
                  <h2 className="serif">Incoming Quote Requests</h2>
                </div>
                <div className="owner-filter-group" role="group" aria-label="Filter quote requests by status">
                  {(['All', 'New', 'Quoted', 'Converted', 'Archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`owner-filter-btn focus-ring ${inquiryFilter === st ? 'active' : ''}`}
                      aria-pressed={inquiryFilter === st}
                      onClick={() => setInquiryFilter(st)}
                      data-testid={`inquiry-filter-${st.toLowerCase()}`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="owner-empty" data-testid="inquiries-empty">
                  <Inbox size={22} aria-hidden="true" />
                  <strong>No quote requests match “{inquiryFilter}”.</strong>
                  <p>Submit a simulated inquiry on /quote or switch filters to view all requests.</p>
                </div>
              ) : (
                <div className="owner-inquiries-list">
                  {filteredInquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className="owner-inquiry-card"
                      data-testid={`inquiry-card-${inq.referenceCode}`}
                    >
                      <div className="owner-inquiry-top">
                        <div>
                          <span className="owner-inq-ref">{inq.referenceCode}</span>
                          <strong>{inq.customerName}</strong>
                          <small>{inq.customerEmail}</small>
                        </div>
                        <span
                          className={`owner-pill ${statusTone(inq.status)}`}
                          data-testid={`inquiry-status-${inq.referenceCode}`}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <div className="owner-inquiry-meta">
                        <span>
                          {servicesCatalog[inq.quote.service].title} ({inq.quote.beds}{' '}
                          {inq.quote.service === 'commercial' ? 'zone' : 'bed'} / {inq.quote.baths}{' '}
                          {inq.quote.service === 'commercial' ? 'restroom' : 'bath'})
                        </span>
                        <span>Requested: {formatHumanDate(inq.requestedDate)}</span>
                        <span>{inq.postalArea}</span>
                        <strong>{money(inq.totals.total)} CAD incl. GST</strong>
                      </div>
                      {inq.note && <p className="owner-inquiry-note">“{inq.note}”</p>}
                      <div className="owner-inquiry-actions">
                        {inq.status !== 'Quoted' && (
                          <button
                            type="button"
                            className="owner-ghost-btn focus-ring"
                            onClick={() => handleInquiryStatusChange(inq.id, 'Quoted')}
                            data-testid={`inquiry-mark-quoted-${inq.referenceCode}`}
                          >
                            Mark Quoted
                          </button>
                        )}
                        {inq.status !== 'Converted' && (
                          <button
                            type="button"
                            className="owner-ghost-btn accent focus-ring"
                            onClick={() => handleInquiryStatusChange(inq.id, 'Converted')}
                            data-testid={`inquiry-mark-converted-${inq.referenceCode}`}
                          >
                            Mark Converted
                          </button>
                        )}
                        {inq.status !== 'Archived' ? (
                          <button
                            type="button"
                            className="owner-ghost-btn focus-ring"
                            onClick={() => handleInquiryStatusChange(inq.id, 'Archived')}
                            data-testid={`inquiry-archive-${inq.referenceCode}`}
                          >
                            Archive
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="owner-ghost-btn focus-ring"
                            onClick={() => handleInquiryStatusChange(inq.id, 'New')}
                          >
                            Reopen as New
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Editable Service Pricing & Business Hours */}
          {showOverviewOr('settings') && (
            <section
              className="owner-two-col"
              aria-label="Editable pricing and operating hours"
              data-testid="owner-settings-section"
            >
              <form className="owner-card" onSubmit={handlePricingSave} noValidate data-testid="owner-pricing-form">
                <div className="owner-card-head">
                  <div>
                    <p className="eyebrow">Live Sync With /quote &amp; /book</p>
                    <h2 className="serif">Editable Service Pricing (CAD)</h2>
                  </div>
                </div>
                <p className="owner-card-desc">
                  Adjust illustrative starting 1-bed / 1-bath base rates (before 5% GST) and optional add-ons. Existing
                  booking price snapshots stay intact.
                </p>

                {pricingMessage && (
                  <div
                    className={`owner-status-banner ${pricingMessage.kind}`}
                    role={pricingMessage.kind === 'err' ? 'alert' : 'status'}
                    data-testid="pricing-feedback"
                  >
                    {pricingMessage.text}
                  </div>
                )}

                <div className="owner-form-grid">
                  {serviceOrder.map((svc: Service) => (
                    <div key={svc} className="owner-field">
                      <label htmlFor={`price-${svc}`}>{servicesCatalog[svc].title} base ($)</label>
                      <input
                        id={`price-${svc}`}
                        type="number"
                        step="0.01"
                        min={50}
                        max={2000}
                        value={Number.isNaN(pricingDraft.serviceBases[svc]) ? '' : pricingDraft.serviceBases[svc]}
                        onChange={(e) =>
                          setPricingDraft({
                            ...pricingDraft,
                            serviceBases: {
                              ...pricingDraft.serviceBases,
                              [svc]: e.target.valueAsNumber,
                            },
                          })
                        }
                        data-testid={`input-price-${svc}`}
                      />
                    </div>
                  ))}
                  <div className="owner-field">
                    <label htmlFor="price-extra-bed">Extra bedroom / zone ($)</label>
                    <input
                      id="price-extra-bed"
                      type="number"
                      step="0.01"
                      min={0}
                      max={300}
                      value={Number.isNaN(pricingDraft.extraBed) ? '' : pricingDraft.extraBed}
                      onChange={(e) => setPricingDraft({ ...pricingDraft, extraBed: e.target.valueAsNumber })}
                      data-testid="input-price-extra-bed"
                    />
                  </div>
                  <div className="owner-field">
                    <label htmlFor="price-extra-bath">Extra bathroom / restroom ($)</label>
                    <input
                      id="price-extra-bath"
                      type="number"
                      step="0.01"
                      min={0}
                      max={300}
                      value={Number.isNaN(pricingDraft.extraBath) ? '' : pricingDraft.extraBath}
                      onChange={(e) => setPricingDraft({ ...pricingDraft, extraBath: e.target.valueAsNumber })}
                      data-testid="input-price-extra-bath"
                    />
                  </div>
                </div>

                <p className="owner-subhead">Optional Add-On Rates (CAD · Not Discounted)</p>
                <div className="owner-form-grid">
                  {addOnOptions.map((a) => (
                    <div key={a.key} className="owner-field">
                      <label htmlFor={`addon-${a.key}`}>{a.label} ($)</label>
                      <input
                        id={`addon-${a.key}`}
                        type="number"
                        step="0.01"
                        min={0}
                        max={300}
                        value={
                          Number.isNaN(pricingDraft.addOns[a.key as AddOnKey])
                            ? ''
                            : pricingDraft.addOns[a.key as AddOnKey]
                        }
                        onChange={(e) =>
                          setPricingDraft({
                            ...pricingDraft,
                            addOns: {
                              ...pricingDraft.addOns,
                              [a.key]: e.target.valueAsNumber,
                            },
                          })
                        }
                        data-testid={`input-addon-${a.key}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="owner-form-actions">
                  <button type="submit" className="btn btn-gold owner-sm-btn focus-ring" data-testid="save-pricing-btn">
                    Save Pricing
                  </button>
                  <button
                    type="button"
                    className="owner-ghost-btn focus-ring"
                    onClick={handleRestorePricingDefaults}
                    data-testid="reset-pricing-btn"
                  >
                    Restore Defaults
                  </button>
                </div>
              </form>

              <form className="owner-card" onSubmit={handleHoursSave} noValidate data-testid="owner-hours-form">
                <div className="owner-card-head">
                  <div>
                    <p className="eyebrow">Live Sync With /book Calendar &amp; Slots</p>
                    <h2 className="serif">Edmonton Business Hours (MT)</h2>
                  </div>
                </div>
                <p className="owner-card-desc">
                  Toggle open days and Mountain Time windows. Saving immediately updates selectable dates and available
                  slots in the customer booking flow.
                </p>

                {hoursMessage && (
                  <div
                    className={`owner-status-banner ${hoursMessage.kind}`}
                    role={hoursMessage.kind === 'err' ? 'alert' : 'status'}
                    data-testid="hours-feedback"
                  >
                    {hoursMessage.text}
                  </div>
                )}

                <div className="owner-hours-list">
                  {orderedHoursIndices.map((dayIdx) => {
                    const row = hoursDraft.find((d) => d.dayIndex === dayIdx)!;
                    return (
                      <div key={row.day} className={`owner-hour-row ${row.enabled ? '' : 'closed'}`}>
                        <label className="owner-hour-toggle">
                          <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) =>
                              setHoursDraft((prev) =>
                                prev.map((d) => (d.dayIndex === dayIdx ? { ...d, enabled: e.target.checked } : d)),
                              )
                            }
                            data-testid={`hours-toggle-${row.day.toLowerCase()}`}
                          />
                          <span>{row.day}</span>
                        </label>
                        {row.enabled ? (
                          <div className="owner-hour-selects">
                            <label className="sr-only" htmlFor={`open-${row.day}`}>
                              {row.day} opening time
                            </label>
                            <select
                              id={`open-${row.day}`}
                              className="owner-select focus-ring"
                              value={row.openHour}
                              onChange={(e) =>
                                setHoursDraft((prev) =>
                                  prev.map((d) =>
                                    d.dayIndex === dayIdx ? { ...d, openHour: Number(e.target.value) } : d,
                                  ),
                                )
                              }
                              data-testid={`hours-open-${row.day.toLowerCase()}`}
                            >
                              {OPEN_HOUR_CHOICES.map((h) => (
                                <option key={h} value={h}>
                                  {formatHourLabel(h)}
                                </option>
                              ))}
                            </select>
                            <span aria-hidden="true">–</span>
                            <label className="sr-only" htmlFor={`close-${row.day}`}>
                              {row.day} closing time
                            </label>
                            <select
                              id={`close-${row.day}`}
                              className="owner-select focus-ring"
                              value={row.closeHour}
                              onChange={(e) =>
                                setHoursDraft((prev) =>
                                  prev.map((d) =>
                                    d.dayIndex === dayIdx ? { ...d, closeHour: Number(e.target.value) } : d,
                                  ),
                                )
                              }
                              data-testid={`hours-close-${row.day.toLowerCase()}`}
                            >
                              {CLOSE_HOUR_CHOICES.map((h) => (
                                <option key={h} value={h}>
                                  {formatHourLabel(h)}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <span className="owner-closed-tag">Closed</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="owner-form-actions">
                  <button type="submit" className="btn btn-gold owner-sm-btn focus-ring" data-testid="save-hours-btn">
                    Save Business Hours
                  </button>
                  <button
                    type="button"
                    className="owner-ghost-btn focus-ring"
                    onClick={handleRestoreHoursDefaults}
                    data-testid="reset-hours-btn"
                  >
                    Restore Defaults
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Illustrative Edmonton Service-Area Map */}
          {showOverviewOr('coverage') && (
            <section
              className="owner-card"
              aria-label="Illustrative Edmonton service area map"
              data-testid="owner-map-section"
            >
              <div className="owner-card-head">
                <div>
                  <p className="eyebrow">Illustrative Coverage Map · Edmonton, Alberta (Demo)</p>
                  <h2 className="serif">Edmonton Metro Service Zones</h2>
                </div>
                <span className="owner-hint-chip">Active bookings grouped by demo postal prefix</span>
              </div>

              <div className="owner-map-layout">
                <div className="owner-map-canvas">
                  <svg
                    viewBox="0 0 460 310"
                    role="group"
                    aria-label="Illustrative stylized map of Greater Edmonton showing St. Albert T8N, Central Edmonton T5, South Edmonton T6, and Sherwood Park T8A through T8C"
                    className="edmonton-svg"
                  >
                    <rect x="0" y="0" width="460" height="310" rx="16" fill="#0f1b2d" />
                    {/* Subtle architectural grid */}
                    <g stroke="rgba(239,216,164,0.08)" strokeWidth="1">
                      <line x1="90" y1="0" x2="90" y2="310" />
                      <line x1="180" y1="0" x2="180" y2="310" />
                      <line x1="270" y1="0" x2="270" y2="310" />
                      <line x1="360" y1="0" x2="360" y2="310" />
                      <line x1="0" y1="80" x2="460" y2="80" />
                      <line x1="0" y1="160" x2="460" y2="160" />
                      <line x1="0" y1="240" x2="460" y2="240" />
                    </g>
                    {/* Illustrative Anthony Henday Ring Road */}
                    <ellipse
                      cx="228"
                      cy="176"
                      rx="116"
                      ry="92"
                      fill="rgba(212,178,112,0.06)"
                      stroke="rgba(212,178,112,0.38)"
                      strokeWidth="2"
                      strokeDasharray="6 5"
                    />
                    {/* Illustrative North Saskatchewan River */}
                    <path
                      d="M 38 258 C 110 232, 165 205, 224 176 C 276 150, 326 112, 422 64"
                      fill="none"
                      stroke="rgba(130, 178, 224, 0.45)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <text x="52" y="284" fill="rgba(239,216,164,0.6)" fontSize="10" letterSpacing="1.4">
                      NORTH SASKATCHEWAN RIVER · ILLUSTRATIVE ONLY
                    </text>

                    {/* Interactive Zone Pins */}
                    {EDMONTON_ZONES.map((z) => {
                      const isSelected = z.id === activeZone;
                      const stat = zoneStats[z.id];
                      return (
                        <g
                          key={z.id}
                          className="map-pin-group"
                          role="button"
                          aria-pressed={isSelected}
                          tabIndex={0}
                          aria-label={`${z.prefixes} · ${stat.count} visits in ${z.name}`}
                          onClick={() => setActiveZone(z.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveZone(z.id);
                            }
                          }}
                        >
                          <circle
                            cx={z.cx}
                            cy={z.cy}
                            r={isSelected ? 26 : 19}
                            fill={isSelected ? 'rgba(212,178,112,0.28)' : 'rgba(212,178,112,0.14)'}
                            stroke="#d4b270"
                            strokeWidth={isSelected ? 2 : 1.2}
                          />
                          <circle cx={z.cx} cy={z.cy} r="7" fill={isSelected ? '#efd8a4' : '#d4b270'} />
                          <text
                            x={z.cx}
                            y={z.cy - 28}
                            textAnchor="middle"
                            fill="#fffdf8"
                            fontSize="11.5"
                            fontWeight="600"
                          >
                            {z.prefixes} · {stat.count}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="owner-map-legend">
                  <div className="owner-zone-detail" data-testid="active-zone-detail">
                    <p className="eyebrow">Selected Demo Zone · {activeZoneMeta.prefixes}</p>
                    <h3 className="serif">{activeZoneMeta.name}</h3>
                    <p>{activeZoneMeta.neighbourhoods}</p>
                    <div className="owner-zone-metrics">
                      <div>
                        <span>Active bookings</span>
                        <strong>{zoneStats[activeZoneMeta.id].count}</strong>
                      </div>
                      <div>
                        <span>Booked CAD</span>
                        <strong>{money(zoneStats[activeZoneMeta.id].revenue)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="owner-zone-list" role="group" aria-label="Select Edmonton demo zone">
                    {EDMONTON_ZONES.map((z) => {
                      const stat = zoneStats[z.id];
                      return (
                        <button
                          key={z.id}
                          type="button"
                          aria-pressed={z.id === activeZone}
                          className={`owner-zone-btn focus-ring ${z.id === activeZone ? 'active' : ''}`}
                          onClick={() => setActiveZone(z.id)}
                          data-testid={`zone-btn-${z.id}`}
                        >
                          <span>
                            <strong>{z.name}</strong>
                            <small>{z.prefixes}</small>
                          </span>
                          <em>{stat.count} visits</em>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}
          <p className="owner-card-desc">{sessionNotice}</p>
        </main>
      </div>
    </div>
  );
}
