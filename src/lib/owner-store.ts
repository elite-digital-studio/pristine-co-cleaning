import {
  addDaysIso,
  BOOKING_DRAFT_KEY,
  defaultDaySchedules,
  resetSimulatedBookings,
  todayIso,
  parseIsoDate,
  type DaySchedule,
  type SimulatedBooking,
} from './booking-store.ts';
import {
  calculateQuote,
  defaultPricingSettings,
  validatePricingSettings,
  type PricingSettings,
  type Quote,
} from './quote.ts';

export type QuoteRequestStatus = 'New' | 'Quoted' | 'Converted' | 'Archived';

export type SimulatedQuoteRequest = {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: QuoteRequestStatus;
  customerName: string;
  customerEmail: string;
  requestedDate: string;
  postalArea: string;
  note: string;
  quote: Quote;
  totals: ReturnType<typeof calculateQuote>;
  isSeedDemo?: boolean;
};

export const PRICING_SETTINGS_KEY = 'pristine-demo-pricing-v1';
export const HOURS_SETTINGS_KEY = 'pristine-demo-hours-v1';
export const INQUIRIES_STORE_KEY = 'pristine-demo-inquiries-v1';

export function validateDaySchedules(schedules: DaySchedule[]): { ok: true } | { ok: false; error: string } {
  if (!Array.isArray(schedules) || schedules.length !== 7) {
    return { ok: false, error: 'All seven days of the week must be configured.' };
  }
  const anyOpen = schedules.some((d) => d.enabled);
  if (!anyOpen) {
    return { ok: false, error: 'At least one day of the week must remain open for simulated bookings.' };
  }
  for (const d of schedules) {
    if (!d.enabled) continue;
    if (
      !Number.isInteger(d.openHour) ||
      !Number.isInteger(d.closeHour) ||
      d.openHour < 6 ||
      d.openHour > 19 ||
      d.closeHour < 8 ||
      d.closeHour > 21
    ) {
      return { ok: false, error: `${d.day}: Hours must be between 6:00 AM and 9:00 PM.` };
    }
    if (d.closeHour - d.openHour < 2) {
      return { ok: false, error: `${d.day}: Closing time must be at least 2 hours after opening time.` };
    }
  }
  return { ok: true };
}

export function loadPricingSettings(): PricingSettings {
  try {
    const raw = sessionStorage.getItem(PRICING_SETTINGS_KEY);
    if (!raw) return clonePricing(defaultPricingSettings);
    const parsed = JSON.parse(raw) as PricingSettings;
    if (parsed && validatePricingSettings(parsed).ok) {
      return parsed;
    }
  } catch {
    // Ignore storage issues.
  }
  return clonePricing(defaultPricingSettings);
}

export function savePricingSettings(settings: PricingSettings): { ok: true } | { ok: false; error: string } {
  const check = validatePricingSettings(settings);
  if (!check.ok) return check;
  try {
    sessionStorage.setItem(PRICING_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    return { ok: false, error: 'Cannot save. Enable browser session storage.' };
  }
  return { ok: true };
}

export function clonePricing(p: PricingSettings): PricingSettings {
  return {
    serviceBases: { ...p.serviceBases },
    extraBed: p.extraBed,
    extraBath: p.extraBath,
    addOns: { ...p.addOns },
  };
}

export function loadDaySchedules(): DaySchedule[] {
  try {
    const raw = sessionStorage.getItem(HOURS_SETTINGS_KEY);
    if (!raw) return defaultDaySchedules.map((d) => ({ ...d }));
    const parsed = JSON.parse(raw) as DaySchedule[];
    if (validateDaySchedules(parsed).ok) {
      return parsed;
    }
  } catch {
    // Ignore storage issues.
  }
  return defaultDaySchedules.map((d) => ({ ...d }));
}

export function saveDaySchedules(schedules: DaySchedule[]): { ok: true } | { ok: false; error: string } {
  const check = validateDaySchedules(schedules);
  if (!check.ok) return check;
  try {
    sessionStorage.setItem(HOURS_SETTINGS_KEY, JSON.stringify(schedules));
  } catch {
    return { ok: false, error: 'Cannot save. Enable browser session storage.' };
  }
  return { ok: true };
}

export function buildSeedQuoteRequests(today = todayIso()): SimulatedQuoteRequest[] {
  const q1: Quote = {
    service: 'deep',
    beds: 3,
    baths: 2,
    frequency: 'once',
    oven: true,
    fridge: false,
    windows: false,
    laundry: false,
  };
  const q2: Quote = {
    service: 'commercial',
    beds: 4,
    baths: 2,
    frequency: 'weekly',
    oven: false,
    fridge: false,
    windows: true,
    laundry: false,
  };
  const q3: Quote = {
    service: 'move-out',
    beds: 2,
    baths: 2,
    frequency: 'once',
    oven: true,
    fridge: true,
    windows: false,
    laundry: false,
  };

  return [
    {
      id: 'seed-inq-1',
      referenceCode: 'PRC-INQ-101',
      createdAt: `${today}T08:30:00.000Z`,
      status: 'New',
      customerName: 'Morgan L. (Sample)',
      customerEmail: 'sample-morgan@example.invalid',
      requestedDate: addDaysIso(today, 3),
      postalArea: 'Oliver, Edmonton · T5K',
      note: 'Looking for a spring deep clean before family visits (fictional demo inquiry).',
      quote: q1,
      totals: calculateQuote(q1),
      isSeedDemo: true,
    },
    {
      id: 'seed-inq-2',
      referenceCode: 'PRC-INQ-102',
      createdAt: `${addDaysIso(today, -1)}T15:20:00.000Z`,
      status: 'Quoted',
      customerName: 'Strathcona Studio (Sample)',
      customerEmail: 'sample-strathcona@example.invalid',
      requestedDate: addDaysIso(today, 5),
      postalArea: 'Old Strathcona, Edmonton · T6E',
      note: 'Weekly after-hours commercial workspace reset (fictional demo inquiry).',
      quote: q2,
      totals: calculateQuote(q2),
      isSeedDemo: true,
    },
    {
      id: 'seed-inq-3',
      referenceCode: 'PRC-INQ-103',
      createdAt: `${addDaysIso(today, -2)}T11:10:00.000Z`,
      status: 'New',
      customerName: 'Casey W. (Sample)',
      customerEmail: 'sample-casey@example.invalid',
      requestedDate: addDaysIso(today, 6),
      postalArea: 'Sherwood Park · T8A',
      note: 'Empty townhouse handover clean at month end (fictional demo inquiry).',
      quote: q3,
      totals: calculateQuote(q3),
      isSeedDemo: true,
    },
  ];
}

export function loadSimulatedQuoteRequests(today = todayIso()): SimulatedQuoteRequest[] {
  try {
    const raw = sessionStorage.getItem(INQUIRIES_STORE_KEY);
    if (!raw) {
      const seeded = buildSeedQuoteRequests(today);
      sessionStorage.setItem(INQUIRIES_STORE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as SimulatedQuoteRequest[];
    }
  } catch {
    // Ignore storage issues.
  }
  return buildSeedQuoteRequests(today);
}

export function saveSimulatedQuoteRequests(items: SimulatedQuoteRequest[]) {
  try {
    sessionStorage.setItem(INQUIRIES_STORE_KEY, JSON.stringify(items));
  } catch {
    return false;
  }
  return true;
}

export function createSimulatedQuoteRequest(
  input: {
    customerName: string;
    customerEmail: string;
    requestedDate: string;
    note?: string;
    postalArea?: string;
    quote: Quote;
  },
  existing: SimulatedQuoteRequest[],
  pricing: PricingSettings = defaultPricingSettings,
  today = todayIso(),
): { ok: true; item: SimulatedQuoteRequest; nextItems: SimulatedQuoteRequest[] } | { ok: false; error: string } {
  const name = input.customerName.trim();
  const email = input.customerEmail.trim();
  if (!name || name.length > 100) {
    return { ok: false, error: 'Enter a demo name (up to 100 characters).' };
  }
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email format.' };
  }
  if (!parseIsoDate(input.requestedDate) || input.requestedDate < today) {
    return { ok: false, error: 'Select today or a future requested date.' };
  }

  const seq = 100 + existing.length + 1;
  const item: SimulatedQuoteRequest = {
    id: `inq-${Date.now()}-${seq}`,
    referenceCode: `PRC-INQ-${seq}`,
    createdAt: new Date().toISOString(),
    status: 'New',
    customerName: name,
    customerEmail: email,
    requestedDate: input.requestedDate,
    postalArea: (input.postalArea || '').trim() || 'Edmonton Area (Demo)',
    note: (input.note || '').trim().slice(0, 300),
    quote: { ...input.quote },
    totals: calculateQuote(input.quote, pricing),
  };

  return {
    ok: true,
    item,
    nextItems: [item, ...existing],
  };
}

export function updateQuoteRequestStatus(
  items: SimulatedQuoteRequest[],
  id: string,
  status: QuoteRequestStatus,
): SimulatedQuoteRequest[] {
  return items.map((item) => (item.id === id ? { ...item, status } : item));
}

export type RevenueRange = '7d' | '30d' | 'all';

export type RevenueChartPoint = {
  date: string;
  label: string;
  booked: number;
  collected: number;
};

export function computeDashboardMetrics(
  bookings: SimulatedBooking[],
  inquiries: SimulatedQuoteRequest[],
  today = todayIso(),
) {
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled');
  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'Cancelled');
  const todaysBookings = activeBookings.filter((b) => b.date === today);
  const upcomingBookings = activeBookings.filter((b) => b.date > today && b.status !== 'Completed');

  const bookedRevenue = Math.round(activeBookings.reduce((sum, b) => sum + b.totals.total, 0) * 100) / 100;
  const collectedRevenue = Math.round(completedBookings.reduce((sum, b) => sum + b.totals.total, 0) * 100) / 100;
  const pendingInquiries = inquiries.filter((i) => i.status === 'New').length;

  return {
    totalActiveAppointments: activeBookings.length,
    todayCount: todaysBookings.length,
    upcomingCount: upcomingBookings.length,
    completedCount: completedBookings.length,
    cancelledCount: cancelledBookings.length,
    bookedRevenue,
    collectedRevenue,
    pendingInquiries,
    totalInquiries: inquiries.length,
  };
}

export function buildRevenueSeries(
  bookings: SimulatedBooking[],
  range: RevenueRange,
  today = todayIso(),
): { points: RevenueChartPoint[]; minDate: string; maxDate: string; bookedTotal: number; collectedTotal: number } {
  const minDate = range === '7d' ? addDaysIso(today, -6) : range === '30d' ? addDaysIso(today, -29) : '';
  const maxDate = range === 'all' ? '' : today;

  const filtered = bookings.filter((b) => {
    if (b.status === 'Cancelled') return false;
    if (minDate && b.date < minDate) return false;
    if (maxDate && b.date > maxDate) return false;
    return true;
  });

  const byDate = new Map<string, { booked: number; collected: number }>();
  for (const b of filtered) {
    const entry = byDate.get(b.date) || { booked: 0, collected: 0 };
    entry.booked = Math.round((entry.booked + b.totals.total) * 100) / 100;
    if (b.status === 'Completed') {
      entry.collected = Math.round((entry.collected + b.totals.total) * 100) / 100;
    }
    byDate.set(b.date, entry);
  }

  const dates = [...byDate.keys()].sort();
  const points: RevenueChartPoint[] = dates.map((iso) => {
    const label = parseIsoDate(iso)!.toLocaleDateString('en-CA', {
      timeZone: 'America/Edmonton',
      month: 'short',
      day: 'numeric',
    });
    const row = byDate.get(iso)!;
    return { date: iso, label, booked: row.booked, collected: row.collected };
  });

  const bookedTotal = Math.round(points.reduce((s, p) => s + p.booked, 0) * 100) / 100;
  const collectedTotal = Math.round(points.reduce((s, p) => s + p.collected, 0) * 100) / 100;

  return { points, bookedTotal, collectedTotal, minDate, maxDate };
}

export type EdmontonZoneId = 'edmonton-t5' | 'edmonton-t6' | 'sherwood-park' | 'st-albert';

export function classifyEdmontonZone(postalCode: string): EdmontonZoneId {
  const clean = postalCode.trim().toUpperCase().replace(/\s+/g, '');
  if (clean.startsWith('T8N')) return 'st-albert';
  if (/^T8[ABC]/.test(clean)) return 'sherwood-park';
  if (clean.startsWith('T6')) return 'edmonton-t6';
  return 'edmonton-t5';
}

export function resetAllDemoData(today = todayIso()) {
  const bookings = resetSimulatedBookings(today);
  const pricing = clonePricing(defaultPricingSettings);
  const schedules = defaultDaySchedules.map((d) => ({ ...d }));
  const inquiries = buildSeedQuoteRequests(today);
  sessionStorage.removeItem(PRICING_SETTINGS_KEY);
  sessionStorage.removeItem(HOURS_SETTINGS_KEY);
  sessionStorage.removeItem(BOOKING_DRAFT_KEY);
  sessionStorage.removeItem('pristine-demo-quote');
  if (!saveSimulatedQuoteRequests(inquiries)) throw new Error('Reset incomplete');
  return { bookings, pricing, schedules, inquiries };
}
