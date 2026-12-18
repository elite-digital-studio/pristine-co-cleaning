import {
  calculateQuote,
  checkPostalCoverage,
  defaultPricingSettings,
  type Frequency,
  type PricingSettings,
  type Quote,
  type Service,
} from './quote.ts';

export type BookingStatus = 'Confirmed' | 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';

export const BOOKING_STATUS_ORDER: BookingStatus[] = [
  'Confirmed',
  'Scheduled',
  'In Progress',
  'Completed',
  'Cancelled',
];

export type DaySchedule = {
  dayIndex: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
  day: 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  enabled: boolean;
  openHour: number; // 6..20 (24h)
  closeHour: number; // 8..21 (24h)
};

export const defaultDaySchedules: DaySchedule[] = [
  { dayIndex: 0, day: 'Sun', enabled: false, openHour: 9, closeHour: 15 },
  { dayIndex: 1, day: 'Mon', enabled: true, openHour: 8, closeHour: 18 },
  { dayIndex: 2, day: 'Tue', enabled: true, openHour: 8, closeHour: 18 },
  { dayIndex: 3, day: 'Wed', enabled: true, openHour: 8, closeHour: 18 },
  { dayIndex: 4, day: 'Thu', enabled: true, openHour: 8, closeHour: 18 },
  { dayIndex: 5, day: 'Fri', enabled: true, openHour: 8, closeHour: 18 },
  { dayIndex: 6, day: 'Sat', enabled: true, openHour: 9, closeHour: 16 },
];

export type SimulatedBooking = {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: BookingStatus;
  service: Service;
  beds: number;
  baths: number;
  frequency: Frequency;
  oven: boolean;
  fridge: boolean;
  windows: boolean;
  laundry: boolean;
  date: string; // YYYY-MM-DD (Mountain Time / local)
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  postalCode: string;
  addressLabel: string;
  notes: string;
  totals: {
    cleaning: number;
    discount: number;
    extras: number;
    pretax: number;
    gst: number;
    total: number;
  };
  isSeedDemo?: boolean;
};

export type SlotInfo = {
  time: string;
  available: boolean;
  reason?: 'booked' | 'closed';
};

export const BOOKING_STORE_KEY = 'pristine-demo-bookings-v1';
export const BOOKING_DRAFT_KEY = 'pristine-demo-booking-draft-v1';

export function formatHourLabel(hour24: number): string {
  const normalized = ((hour24 % 24) + 24) % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

// Convert instants once; UTC noon below is a timezone-neutral carrier for civil dates.
const mountain = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Edmonton',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});
export function edmontonClock(now = new Date()) {
  const { year, month, day, hour } = Object.fromEntries(mountain.formatToParts(now).map((p) => [p.type, p.value]));
  return { today: `${year}-${month}-${day}`, hour: Number(hour) };
}
export function slotHour(slot: string) {
  return (Number(slot.split(':')[0]) % 12) + (slot.endsWith('PM') ? 12 : 0);
}
export function todayIso(now = new Date()): string {
  return edmontonClock(now).today;
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  if (!dt) return iso;
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatIsoDate(dt);
}

export function nextOpenDateIso(fromIso: string, schedules: DaySchedule[] = defaultDaySchedules): string {
  let cursor = fromIso;
  for (let i = 0; i < 21; i++) {
    const dt = parseIsoDate(cursor);
    if (dt) {
      const sched = schedules.find((s) => s.dayIndex === dt.getUTCDay());
      if (sched?.enabled) return cursor;
    }
    cursor = addDaysIso(cursor, 1);
  }
  return fromIso;
}

export function formatHumanDate(iso: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return iso;
  return dt.toLocaleDateString('en-CA', {
    timeZone: 'America/Edmonton',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isDateSelectable(
  iso: string,
  today = todayIso(),
  schedules: DaySchedule[] = defaultDaySchedules,
): boolean {
  const dt = parseIsoDate(iso);
  if (!dt) return false;
  if (iso < today) return false;
  const sched = schedules.find((s) => s.dayIndex === dt.getUTCDay());
  return Boolean(sched?.enabled);
}

export function getBaseSlotsForDate(iso: string, schedules: DaySchedule[] = defaultDaySchedules): string[] {
  const dt = parseIsoDate(iso);
  if (!dt) return [];
  const sched = schedules.find((s) => s.dayIndex === dt.getUTCDay());
  if (!sched || !sched.enabled) return [];

  const lastStart = Math.max(sched.openHour, sched.closeHour - 3);
  const slots: string[] = [];
  for (let h = sched.openHour; h <= lastStart; h++) {
    // Skip 12:00 PM lunch break when multi-slot day spans across noon
    if (h === 12 && sched.openHour < 12 && lastStart > 12) continue;
    slots.push(formatHourLabel(h));
  }
  if (slots.length === 0) {
    slots.push(formatHourLabel(sched.openHour));
  }
  return slots;
}

/**
 * Seeded fictional Edmonton demo reservations (clearly marked isSeedDemo: true)
 * so the calendar shows realistic available/limited/booked states and the
 * Owner Dashboard starts with coherent simulated data (including today & completed).
 */
export function buildSeedBookings(today = todayIso()): SimulatedBooking[] {
  const day1 = nextOpenDateIso(addDaysIso(today, 1));
  const day2 = nextOpenDateIso(addDaysIso(day1, 1));
  const day3 = nextOpenDateIso(addDaysIso(day2, 2));
  const pastDay1 = addDaysIso(today, -2);
  const pastDay2 = addDaysIso(today, -5);

  const q1: Quote = {
    service: 'standard',
    beds: 2,
    baths: 2,
    frequency: 'biweekly',
    oven: false,
    fridge: false,
    windows: false,
    laundry: false,
  };
  const q2: Quote = {
    service: 'commercial',
    beds: 3,
    baths: 2,
    frequency: 'weekly',
    oven: false,
    fridge: false,
    windows: true,
    laundry: false,
  };
  const q3: Quote = {
    service: 'deep',
    beds: 3,
    baths: 2,
    frequency: 'once',
    oven: true,
    fridge: false,
    windows: false,
    laundry: false,
  };
  const qToday: Quote = {
    service: 'standard',
    beds: 3,
    baths: 2,
    frequency: 'biweekly',
    oven: false,
    fridge: true,
    windows: false,
    laundry: false,
  };
  const qCompleted1: Quote = {
    service: 'deep',
    beds: 2,
    baths: 2,
    frequency: 'once',
    oven: false,
    fridge: false,
    windows: true,
    laundry: false,
  };
  const qCompleted2: Quote = {
    service: 'standard',
    beds: 2,
    baths: 1,
    frequency: 'weekly',
    oven: false,
    fridge: false,
    windows: false,
    laundry: true,
  };

  return [
    {
      id: 'seed-demo-1',
      referenceCode: 'PRC-DEMO-101',
      createdAt: `${today}T09:00:00.000Z`,
      status: 'Confirmed',
      ...q1,
      date: day1,
      timeSlot: '10:00 AM',
      customerName: 'Alex M. (Sample)',
      customerEmail: 'sample-alex@example.invalid',
      postalCode: 'T5K 1M4',
      addressLabel: 'Oliver, Edmonton (Sample)',
      notes: 'Fictional demo reservation',
      totals: calculateQuote(q1),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-2',
      referenceCode: 'PRC-DEMO-102',
      createdAt: `${today}T09:15:00.000Z`,
      status: 'Scheduled',
      ...q2,
      date: day1,
      timeSlot: '1:00 PM',
      customerName: 'Riverbend Studio (Sample)',
      customerEmail: 'sample-office@example.invalid',
      postalCode: 'T6R 2K1',
      addressLabel: 'Riverbend, Edmonton (Sample)',
      notes: 'Fictional commercial demo reservation',
      totals: calculateQuote(q2),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-3',
      referenceCode: 'PRC-DEMO-103',
      createdAt: `${today}T09:30:00.000Z`,
      status: 'Confirmed',
      ...q3,
      date: day2,
      timeSlot: '9:00 AM',
      customerName: 'Jordan P. (Sample)',
      customerEmail: 'sample-jordan@example.invalid',
      postalCode: 'T8N 5B2',
      addressLabel: 'St. Albert (Sample)',
      notes: 'Fictional deep-clean demo reservation',
      totals: calculateQuote(q3),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-4',
      referenceCode: 'PRC-DEMO-104',
      createdAt: `${today}T09:45:00.000Z`,
      status: 'Scheduled',
      ...q1,
      service: 'move-out',
      frequency: 'once',
      date: day3,
      timeSlot: '11:00 AM',
      customerName: 'Taylor R. (Sample)',
      customerEmail: 'sample-taylor@example.invalid',
      postalCode: 'T8A 0A1',
      addressLabel: 'Sherwood Park (Sample)',
      notes: 'Fictional move-out demo reservation',
      totals: calculateQuote({ ...q1, service: 'move-out', frequency: 'once' }),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-5',
      referenceCode: 'PRC-DEMO-105',
      createdAt: `${today}T08:15:00.000Z`,
      status: isDateSelectable(today, today) ? 'In Progress' : 'Scheduled',
      ...qToday,
      date: isDateSelectable(today, today) ? today : day2,
      timeSlot: '10:00 AM',
      customerName: 'Priya S. (Sample)',
      customerEmail: 'sample-priya@example.invalid',
      postalCode: 'T6G 2R3',
      addressLabel: 'Garneau, Edmonton (Sample)',
      notes: 'Fictional today demo visit — eco fragrance-free preference',
      totals: calculateQuote(qToday),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-6',
      referenceCode: 'PRC-DEMO-106',
      createdAt: `${pastDay1}T10:00:00.000Z`,
      status: 'Completed',
      ...qCompleted1,
      date: pastDay1,
      timeSlot: '9:00 AM',
      customerName: 'Devon K. (Sample)',
      customerEmail: 'sample-devon@example.invalid',
      postalCode: 'T5N 3M1',
      addressLabel: 'Glenora, Edmonton (Sample)',
      notes: 'Completed fictional sample visit (collected demo total)',
      totals: calculateQuote(qCompleted1),
      isSeedDemo: true,
    },
    {
      id: 'seed-demo-7',
      referenceCode: 'PRC-DEMO-107',
      createdAt: `${pastDay2}T11:00:00.000Z`,
      status: 'Completed',
      ...qCompleted2,
      date: pastDay2,
      timeSlot: '1:00 PM',
      customerName: 'Hanna B. (Sample)',
      customerEmail: 'sample-hanna@example.invalid',
      postalCode: 'T8B 1K4',
      addressLabel: 'Sherwood Park (Sample)',
      notes: 'Completed weekly fictional sample visit',
      totals: calculateQuote(qCompleted2),
      isSeedDemo: true,
    },
  ];
}

export function getDaySlots(
  iso: string,
  bookings: SimulatedBooking[],
  today = todayIso(),
  schedules: DaySchedule[] = defaultDaySchedules,
  currentHour = today === todayIso() ? edmontonClock().hour : -1,
): SlotInfo[] {
  if (!isDateSelectable(iso, today, schedules)) return [];
  const base = getBaseSlotsForDate(iso, schedules);
  // Cancelled bookings release their slot back to the public calendar
  const taken = new Set(bookings.filter((b) => b.date === iso && b.status !== 'Cancelled').map((b) => b.timeSlot));
  return base.map((time) => ({
    time,
    available: !taken.has(time) && (iso !== today || slotHour(time) > currentHour),
    reason: taken.has(time) ? 'booked' : iso === today && slotHour(time) <= currentHour ? 'closed' : undefined,
  }));
}

export function getMonthGrid(year: number, monthIndex: number): (string | null)[] {
  const first = new Date(Date.UTC(year, monthIndex, 1, 12));
  const startOffset = first.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0, 12)).getUTCDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(formatIsoDate(new Date(Date.UTC(year, monthIndex, day, 12))));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export type CreateBookingInput = {
  quote: Quote;
  date: string;
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  postalCode: string;
  addressLabel?: string;
  notes?: string;
};

export type CreateBookingResult =
  { ok: true; booking: SimulatedBooking; nextBookings: SimulatedBooking[] } | { ok: false; error: string };

export function createSimulatedBooking(
  input: CreateBookingInput,
  existingBookings: SimulatedBooking[],
  today = todayIso(),
  schedules: DaySchedule[] = defaultDaySchedules,
  pricing: PricingSettings = defaultPricingSettings,
): CreateBookingResult {
  if (!isDateSelectable(input.date, today, schedules)) {
    return {
      ok: false,
      error: 'Please choose today or a future open date based on current demo business hours.',
    };
  }

  const slots = getDaySlots(input.date, existingBookings, today, schedules);
  const match = slots.find((s) => s.time === input.timeSlot);
  if (!match) {
    return { ok: false, error: 'Please select a valid available time slot.' };
  }
  if (!match.available) {
    return {
      ok: false,
      error:
        match.reason === 'closed'
          ? 'That time has passed in Edmonton. Choose a later slot.'
          : 'That time slot is already reserved in this demo. Please choose another available slot.',
    };
  }

  const name = input.customerName.trim();
  const email = input.customerEmail.trim();
  if (!name || name.length > 100) {
    return { ok: false, error: 'Enter a demo name (up to 100 characters).' };
  }
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email format (e.g. demo@example.com).' };
  }

  const postalCheck = checkPostalCoverage(input.postalCode);
  if (postalCheck.status === 'invalid') {
    return { ok: false, error: postalCheck.message };
  }
  if (postalCheck.status === 'outside') {
    return {
      ok: false,
      error:
        'Please enter an Edmonton, Sherwood Park, or St. Albert postal code (T5, T6, T8A–T8C, or T8N) for this demo.',
    };
  }

  const seq = 200 + existingBookings.length + 1;
  const booking: SimulatedBooking = {
    id: `demo-${Date.now()}-${seq}`,
    referenceCode: `PRC-DEMO-${seq}`,
    createdAt: new Date().toISOString(),
    status: 'Confirmed',
    ...input.quote,
    date: input.date,
    timeSlot: input.timeSlot,
    customerName: name,
    customerEmail: email,
    postalCode: input.postalCode.trim().toUpperCase(),
    addressLabel: (input.addressLabel || '').trim().slice(0, 120) || 'Edmonton Area (Demo)',
    notes: (input.notes || '').trim().slice(0, 300),
    totals: calculateQuote(input.quote, pricing),
  };

  return {
    ok: true,
    booking,
    nextBookings: [booking, ...existingBookings],
  };
}

export function updateBookingStatus(
  bookings: SimulatedBooking[],
  bookingId: string,
  status: BookingStatus,
  schedules = defaultDaySchedules,
  clock = edmontonClock(),
): SimulatedBooking[] {
  const target = bookings.find((b) => b.id === bookingId);
  if (!target || !BOOKING_STATUS_ORDER.includes(status)) throw new Error('Invalid appointment or status.');
  if (target.status === 'Cancelled' && status !== 'Cancelled') {
    const slot = getDaySlots(target.date, bookings, clock.today, schedules, clock.hour).find(
      (s) => s.time === target.timeSlot,
    );
    if (!slot?.available)
      throw new Error(
        slot?.reason === 'booked'
          ? 'Cannot restore: another appointment occupies this slot.'
          : 'Cannot restore: this slot has passed or falls outside current business hours.',
      );
  }
  return bookings.map((b) => (b.id === bookingId ? { ...b, status } : b));
}

export function loadSimulatedBookings(today = todayIso()): SimulatedBooking[] {
  try {
    const raw = sessionStorage.getItem(BOOKING_STORE_KEY);
    if (!raw) {
      const seeded = buildSeedBookings(today);
      sessionStorage.setItem(BOOKING_STORE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SimulatedBooking[];
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
  return buildSeedBookings(today);
}

export function saveSimulatedBookings(bookings: SimulatedBooking[]) {
  try {
    sessionStorage.setItem(BOOKING_STORE_KEY, JSON.stringify(bookings));
  } catch {
    return false;
  }
  return true;
}

export function resetSimulatedBookings(today = todayIso()): SimulatedBooking[] {
  const seeded = buildSeedBookings(today);
  if (!saveSimulatedBookings(seeded)) throw new Error('Session storage unavailable');
  return seeded;
}
