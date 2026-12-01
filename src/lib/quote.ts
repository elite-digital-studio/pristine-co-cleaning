// Sample, fictional CAD rates for the Pristine & Co. portfolio demo.
export const BASE_FEE = 89;
export const PER_BEDROOM = 25;
export const PER_BATHROOM = 30;
export const GST_RATE = 0.05;
export const TAX_LABEL = `GST (${GST_RATE * 100}%)`;

export const SERVICE_TYPES = {
  standard: { label: "Standard clean", multiplier: 1 },
  deep: { label: "Deep clean", multiplier: 1.6 },
  move: { label: "Move-out", multiplier: 1.9 },
} as const;
export type ServiceType = keyof typeof SERVICE_TYPES;

export const FREQUENCIES = {
  once: { label: "One-time", discount: 0 },
  monthly: { label: "Monthly", discount: 0.1 },
  biweekly: { label: "Every 2 weeks", discount: 0.15 },
  weekly: { label: "Weekly", discount: 0.2 },
} as const;
export type Frequency = keyof typeof FREQUENCIES;

export const EXTRAS = {
  oven: { label: "Inside oven", price: 35 },
  fridge: { label: "Inside fridge", price: 30 },
  windows: { label: "Interior windows", price: 45 },
  laundry: { label: "Laundry & folding", price: 25 },
} as const;
export type Extra = keyof typeof EXTRAS;

export interface QuoteInput {
  bedrooms: number;
  bathrooms: number;
  service: ServiceType;
  frequency: Frequency;
  extras: Extra[];
}

export interface QuoteLine {
  label: string;
  amount: number;
}
export interface QuoteResult {
  lines: QuoteLine[];
  subtotal: number;
  tax: number;
  total: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function calculateQuote(input: QuoteInput): QuoteResult {
  const bedrooms = Math.min(8, Math.max(1, Math.floor(input.bedrooms)));
  const bathrooms = Math.min(6, Math.max(1, Math.floor(input.bathrooms)));
  const svc = SERVICE_TYPES[input.service];
  const freq = FREQUENCIES[input.frequency];
  const lines: QuoteLine[] = [];
  lines.push({ label: "Base visit fee", amount: BASE_FEE });
  lines.push({
    label: `${bedrooms} bedroom${bedrooms === 1 ? "" : "s"} × $${PER_BEDROOM}`,
    amount: bedrooms * PER_BEDROOM,
  });
  lines.push({
    label: `${bathrooms} bathroom${bathrooms === 1 ? "" : "s"} × $${PER_BATHROOM}`,
    amount: bathrooms * PER_BATHROOM,
  });
  const rooms = BASE_FEE + bedrooms * PER_BEDROOM + bathrooms * PER_BATHROOM;
  if (svc.multiplier !== 1) {
    lines.push({
      label: `${svc.label} (×${svc.multiplier})`,
      amount: round(rooms * (svc.multiplier - 1)),
    });
  }
  const cleaning = rooms * svc.multiplier;
  const unique = Array.from(new Set(input.extras));
  let extras = 0;
  for (const e of unique) {
    lines.push({ label: EXTRAS[e].label, amount: EXTRAS[e].price });
    extras += EXTRAS[e].price;
  }
  if (freq.discount > 0) {
    lines.push({
      label: `${freq.label} discount (−${freq.discount * 100}% on cleaning)`,
      amount: -round(cleaning * freq.discount),
    });
  }
  const subtotal = round(cleaning * (1 - freq.discount) + extras);
  const tax = round(subtotal * GST_RATE);
  return { lines, subtotal, tax, total: round(subtotal + tax) };
}

export const formatCAD = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n);

export function quoteSavings(input: QuoteInput): number {
  return round(calculateQuote({ ...input, frequency: "once" }).total - calculateQuote(input).total);
}
