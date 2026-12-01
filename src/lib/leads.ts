import { z } from "zod";
import { calculateQuote, type QuoteInput } from "@/lib/quote";
export const STATUSES = ["New", "Contacted", "Booked"] as const;
export type LeadStatus = (typeof STATUSES)[number];
export interface Lead {
  id: string;
  name: string;
  contact: string;
  createdAt: number;
  input: QuoteInput;
  total: number;
  preferredStart: string;
  status: LeadStatus;
  notes: string;
}
export function weekStart(value: string): Date | null {
  const match = /^(\d{4})-W(\d{2})$/.exec(value);
  if (!match?.[1] || !match[2]) return null;
  const year = Number(match[1]),
    week = Number(match[2]);
  if (week < 1 || week > 53) return null;
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = new Date(
    jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 86400000 + (week - 1) * 7 * 86400000,
  );
  const thursday = new Date(monday.getTime() + 3 * 86400000);
  return thursday.getUTCFullYear() === year ? monday : null;
}
export function currentWeek(now = new Date()): string {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}
export function requestSchema(now = new Date()) {
  const minimum = weekStart(currentWeek(now));
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name (at least 2 characters).")
      .max(80, "Keep the name under 80 characters."),
    contact: z
      .string()
      .trim()
      .refine(
        (value) =>
          z.email().safeParse(value).success ||
          /^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/.test(value),
        "Enter a valid email or Canadian phone number.",
      ),
    preferredStart: z.string().refine((value) => {
      const date = weekStart(value);
      return date !== null && minimum !== null && date >= minimum;
    }, "Choose this week or a future start week."),
  });
}
export function updateLead(
  leads: Lead[],
  id: string,
  change: Partial<Pick<Lead, "status" | "notes">>,
): Lead[] {
  return leads.map((lead) => (lead.id === id ? { ...lead, ...change } : lead));
}
export function seedLeads(): Lead[] {
  const specs = [
    {
      name: "Priya",
      service: "deep",
      frequency: "biweekly",
      bedrooms: 3,
      bathrooms: 2,
      status: "New",
    },
    {
      name: "James",
      service: "standard",
      frequency: "weekly",
      bedrooms: 2,
      bathrooms: 1,
      status: "New",
    },
    {
      name: "Maya",
      service: "move",
      frequency: "once",
      bedrooms: 4,
      bathrooms: 2,
      status: "Contacted",
    },
    {
      name: "Alex",
      service: "standard",
      frequency: "monthly",
      bedrooms: 1,
      bathrooms: 1,
      status: "Booked",
    },
  ] as const;
  return specs.map((s, i) => {
    const input: QuoteInput = {
      service: s.service,
      frequency: s.frequency,
      bedrooms: s.bedrooms,
      bathrooms: s.bathrooms,
      extras: [],
    };
    return {
      id: `sample-${i}`,
      name: s.name,
      contact: `${s.name.toLowerCase()}@example.com`,
      createdAt: Date.UTC(2026, 10, 30, 16 - i),
      input,
      total: calculateQuote(input).total,
      preferredStart: "2026-W50",
      status: s.status,
      notes: "",
    };
  });
}
