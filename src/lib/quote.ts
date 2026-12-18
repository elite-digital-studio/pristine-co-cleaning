export type Service = 'standard' | 'commercial' | 'move-out' | 'deep';
export type Frequency = 'once' | 'weekly' | 'biweekly' | 'monthly';

export type Quote = {
  service: Service;
  beds: number;
  baths: number;
  frequency: Frequency;
  oven: boolean;
  fridge: boolean;
  windows: boolean;
  laundry: boolean;
};

export const initialQuote: Quote = {
  service: 'standard',
  beds: 2,
  baths: 1,
  frequency: 'once',
  oven: false,
  fridge: false,
  windows: false,
  laundry: false,
};

export type AddOnKey = 'oven' | 'fridge' | 'windows' | 'laundry';

export type PricingSettings = {
  serviceBases: Record<Service, number>;
  extraBed: number;
  extraBath: number;
  addOns: Record<AddOnKey, number>;
};

export const defaultPricingSettings: PricingSettings = {
  serviceBases: {
    standard: 149,
    commercial: 219,
    deep: 229,
    'move-out': 279,
  },
  extraBed: 25,
  extraBath: 15,
  addOns: {
    oven: 35,
    fridge: 30,
    windows: 45,
    laundry: 25,
  },
};

export const serviceMultipliers: Record<Service, { from: number; multiplier: number }> = {
  standard: { from: 149, multiplier: 1 },
  commercial: { from: 219, multiplier: 1.5 },
  deep: { from: 229, multiplier: 1.6 },
  'move-out': { from: 279, multiplier: 1.9 },
};

export const addOnOptions = [
  { key: 'oven' as const, label: 'Inside oven', amount: 35 },
  { key: 'fridge' as const, label: 'Inside fridge', amount: 30 },
  { key: 'windows' as const, label: 'Interior windows', amount: 45 },
  { key: 'laundry' as const, label: 'Laundry & folding', amount: 25 },
];

export const frequencyOptions: { key: Frequency; label: string; discount: number }[] = [
  { key: 'once', label: 'One-time', discount: 0 },
  { key: 'weekly', label: 'Weekly', discount: 0.2 },
  { key: 'biweekly', label: 'Every 2 weeks', discount: 0.15 },
  { key: 'monthly', label: 'Monthly', discount: 0.1 },
];

export const money = (n: number) => `$${(Math.round((n + Number.EPSILON) * 100) / 100).toFixed(2)}`;
export const wholeDollar = (n: number) => `$${Math.round(n).toLocaleString('en-CA')}`;

export function standardSubtotal(q: Quote, pricing: PricingSettings = defaultPricingSettings) {
  return (
    pricing.serviceBases.standard +
    Math.max(0, q.beds - 1) * pricing.extraBed +
    Math.max(0, q.baths - 1) * pricing.extraBath
  );
}

export function calculateQuote(q: Quote, pricing: PricingSettings = defaultPricingSettings) {
  // All rates are CAD cents; round half up once per line, not per room.
  const cents = (amount: number) => Math.round(amount * 100);
  const multiplier = Math.round(serviceMultipliers[q.service].multiplier * 100);
  const roomDelta =
    Math.max(0, q.beds - 1) * cents(pricing.extraBed) + Math.max(0, q.baths - 1) * cents(pricing.extraBath);
  const cleaning = cents(pricing.serviceBases[q.service]) + Math.round((roomDelta * multiplier) / 100);
  const percent = Math.round((frequencyOptions.find((f) => f.key === q.frequency)?.discount ?? 0) * 100);
  const discount = Math.round((cleaning * percent) / 100);
  const extras = addOnOptions.filter((a) => q[a.key]).reduce((sum, a) => sum + cents(pricing.addOns[a.key]), 0);
  const pretax = cleaning - discount + extras;
  const gst = Math.round((pretax * 5) / 100);
  return {
    cleaning: cleaning / 100,
    discount: discount / 100,
    extras: extras / 100,
    pretax: pretax / 100,
    gst: gst / 100,
    total: (pretax + gst) / 100,
  };
}

export function validatePricingSettings(input: PricingSettings): { ok: true } | { ok: false; error: string } {
  if (
    [...Object.values(input.serviceBases), input.extraBed, input.extraBath, ...Object.values(input.addOns)].some(
      (n) => Math.abs(n * 100 - Math.round(n * 100)) > 1e-8,
    )
  )
    return { ok: false, error: 'Use at most two decimal places for CAD rates.' };
  const services: Service[] = ['standard', 'commercial', 'move-out', 'deep'];
  for (const s of services) {
    const val = input.serviceBases[s];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 50 || val > 2000) {
      return { ok: false, error: 'Each service starting price must be between $50 and $2,000 CAD.' };
    }
  }
  if (!Number.isFinite(input.extraBed) || input.extraBed < 0 || input.extraBed > 300) {
    return { ok: false, error: 'Extra bedroom/zone rate must be between $0 and $300 CAD.' };
  }
  if (!Number.isFinite(input.extraBath) || input.extraBath < 0 || input.extraBath > 300) {
    return { ok: false, error: 'Extra bathroom/restroom rate must be between $0 and $300 CAD.' };
  }
  const addOns: AddOnKey[] = ['oven', 'fridge', 'windows', 'laundry'];
  for (const a of addOns) {
    const val = input.addOns[a];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 300) {
      return { ok: false, error: 'Each add-on price must be between $0 and $300 CAD.' };
    }
  }
  return { ok: true };
}

export function isValidQuote(value: unknown): value is Quote {
  if (!value || typeof value !== 'object') return false;
  const q = value as Record<string, unknown>;
  return (
    typeof q.service === 'string' &&
    Object.hasOwn(serviceMultipliers, q.service) &&
    typeof q.beds === 'number' &&
    Number.isInteger(q.beds) &&
    q.beds >= 0 &&
    q.beds <= 8 &&
    typeof q.baths === 'number' &&
    Number.isInteger(q.baths) &&
    q.baths >= 1 &&
    q.baths <= 6 &&
    typeof q.frequency === 'string' &&
    frequencyOptions.some((f) => f.key === q.frequency) &&
    typeof q.oven === 'boolean' &&
    typeof q.fridge === 'boolean' &&
    typeof q.windows === 'boolean' &&
    typeof q.laundry === 'boolean'
  );
}

export function decodeQuote(search: string): { quote: Quote | null; hasParams: boolean } {
  const p = new URLSearchParams(search);
  const keys = [...p.keys()];
  if (!keys.length) return { quote: null, hasParams: false };

  const allowedKeys = new Set([
    'service',
    'beds',
    'baths',
    'frequency',
    'oven',
    'fridge',
    'windows',
    'laundry',
    'stage',
  ]);
  if (keys.some((k) => !allowedKeys.has(k))) return { quote: null, hasParams: true };

  const rawService = p.get('service');
  const normalizedService = rawService === 'residential' ? 'standard' : rawService;
  const service: Service = normalizedService ? (normalizedService as Service) : initialQuote.service;
  if (!Object.hasOwn(serviceMultipliers, service)) return { quote: null, hasParams: true };

  const bedsParam = p.get('beds');
  const beds = bedsParam !== null ? Number(bedsParam) : initialQuote.beds;
  if (!Number.isInteger(beds) || beds < 0 || beds > 8) return { quote: null, hasParams: true };

  const bathsParam = p.get('baths');
  const baths = bathsParam !== null ? Number(bathsParam) : initialQuote.baths;
  if (!Number.isInteger(baths) || baths < 1 || baths > 6) return { quote: null, hasParams: true };

  const freqParam = p.get('frequency');
  const frequency: Frequency = freqParam ? (freqParam as Frequency) : initialQuote.frequency;
  if (!frequencyOptions.some((f) => f.key === frequency)) return { quote: null, hasParams: true };

  if (
    ['oven', 'fridge', 'windows', 'laundry'].some((key) => p.has(key) && !['0', '1'].includes(p.get(key) || '')) ||
    (p.has('stage') && !['', 'inquiry'].includes(p.get('stage') || ''))
  ) {
    return { quote: null, hasParams: true };
  }

  const bool = (v: string | null) => v === '1';
  return {
    quote: {
      service,
      beds,
      baths,
      frequency,
      oven: bool(p.get('oven')),
      fridge: bool(p.get('fridge')),
      windows: bool(p.get('windows')),
      laundry: bool(p.get('laundry')),
    },
    hasParams: true,
  };
}

export function quoteParams(q: Quote, stage = '') {
  const p = new URLSearchParams({
    service: q.service,
    beds: String(q.beds),
    baths: String(q.baths),
    frequency: q.frequency,
    oven: q.oven ? '1' : '0',
    fridge: q.fridge ? '1' : '0',
    windows: q.windows ? '1' : '0',
    laundry: q.laundry ? '1' : '0',
  });
  if (stage) p.set('stage', stage);
  return p.toString();
}

export function checkPostalCoverage(raw: string): { status: 'invalid' | 'covered' | 'outside'; message: string } {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(normalized)) {
    return { status: 'invalid', message: 'Enter a Canadian postal code in the format T5A 1A1.' };
  }
  const prefix = normalized.slice(0, 3);
  const covered = /^(T5|T6)/.test(prefix) || ['T8A', 'T8B', 'T8C', 'T8N'].some((x) => prefix.startsWith(x));
  return covered
    ? {
        status: 'covered',
        message: 'This code is in an approximate Edmonton-area demo zone: Edmonton, Sherwood Park, or St. Albert.',
      }
    : {
        status: 'outside',
        message: 'This code is outside the approximate Edmonton area shown in this demo.',
      };
}
