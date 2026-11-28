import { z } from "zod";
import { EXTRAS, FREQUENCIES, SERVICE_TYPES, type Extra, type Frequency, type QuoteInput, type ServiceType } from "@/lib/quote";

function parseOrDefault<T>(schema: z.ZodType<T>, value: unknown, defaultValue: T): T {
  const result = schema.safeParse(value);
  return result.success ? result.data : defaultValue;
}

export function scheduleSearchValidator(search: Record<string, unknown>) {
  return {
    service: parseOrDefault(z.string(), search["service"], "standard"),
    frequency: parseOrDefault(z.string(), search["frequency"], "once"),
    bedrooms: parseOrDefault(z.number(), search["bedrooms"], 2),
    bathrooms: parseOrDefault(z.number(), search["bathrooms"], 1),
    extras: parseOrDefault(z.array(z.string()), search["extras"], []),
  };
}

export function normalizeQuoteSearch(search: { service: string; frequency: string; bedrooms: number; bathrooms: number; extras: string[] }): QuoteInput {
  return {
    service: Object.hasOwn(SERVICE_TYPES, search.service) ? search.service as ServiceType : "standard",
    frequency: Object.hasOwn(FREQUENCIES, search.frequency) ? search.frequency as Frequency : "once",
    bedrooms: Number.isFinite(search.bedrooms) ? Math.min(8, Math.max(1, Math.floor(search.bedrooms))) : 2,
    bathrooms: Number.isFinite(search.bathrooms) ? Math.min(6, Math.max(1, Math.floor(search.bathrooms))) : 1,
    extras: [...new Set(search.extras.filter((extra): extra is Extra => Object.hasOwn(EXTRAS, extra)))],
  };
}

export const detailsSchema = z.object({
  name: z.string().trim().min(2, "Enter a name of at least 2 characters.").max(80, "Keep the name under 80 characters."),
  phone: z.string().trim().regex(/^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/, "Enter a Canadian phone number, such as (403) 555-0142."),
  address: z.string().trim().min(5, "Enter a street address of at least 5 characters.").max(160, "Keep the address under 160 characters."),
  postalCode: z.string().trim().regex(/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i, "Enter a Canadian postal code, such as T2P 1J9."),
});
export const schedulingSchema = detailsSchema.extend({
  service: z.enum(["standard", "deep", "move"], { message: "Choose a service." }),
  date: z.string().min(1, "Choose a date."),
  time: z.enum(["8:00 AM", "10:30 AM", "1:00 PM", "3:30 PM"], { message: "Choose a time." }),
  notes: z.string().trim().max(200, "Keep notes under 200 characters."),
  ack: z.literal(true, { message: "Please confirm you understand this is a demo." }),
});