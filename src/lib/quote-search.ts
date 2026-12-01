import {
  EXTRAS,
  FREQUENCIES,
  SERVICE_TYPES,
  type QuoteInput,
  type Extra,
  type Frequency,
  type ServiceType,
} from "@/lib/quote";

export function normalizeQuoteSearch(search: Record<string, unknown>): QuoteInput {
  const room = (value: unknown, fallback: number, max: number) =>
    typeof value === "number" && Number.isFinite(value)
      ? Math.max(1, Math.min(max, Math.floor(value)))
      : fallback;
  return {
    service:
      typeof search["service"] === "string" && Object.hasOwn(SERVICE_TYPES, search["service"])
        ? (search["service"] as ServiceType)
        : "standard",
    frequency:
      typeof search["frequency"] === "string" && Object.hasOwn(FREQUENCIES, search["frequency"])
        ? (search["frequency"] as Frequency)
        : "once",
    bedrooms: room(search["bedrooms"], 2, 8),
    bathrooms: room(search["bathrooms"], 1, 6),
    extras: Array.isArray(search["extras"])
      ? [
          ...new Set(
            search["extras"].filter(
              (value): value is Extra => typeof value === "string" && Object.hasOwn(EXTRAS, value),
            ),
          ),
        ]
      : [],
  };
}

export function quoteSearchValidator(search: Record<string, unknown>): Partial<QuoteInput> {
  return normalizeQuoteSearch(search);
}
