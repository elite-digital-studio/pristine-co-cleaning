import { describe, expect, it } from "vitest";
import { detailsSchema, normalizeQuoteSearch } from "@/lib/schedule";
import { calculateQuote } from "@/lib/quote";

const details = { name: "Demo Guest", phone: "(403) 555-0142", address: "123 Example Street", postalCode: "T2P 1J9" };
describe("demo details validation", () => {
  it("accepts Canadian phone formats", () => {
    for (const phone of ["(403) 555-0142", "+1 403-555-0142", "4035550142"]) expect(detailsSchema.safeParse({ ...details, phone }).success).toBe(true);
    expect(detailsSchema.safeParse({ ...details, phone: "555-0142" }).success).toBe(false);
    expect(detailsSchema.safeParse({ ...details, phone: "+44 20 7946 0958" }).success).toBe(false);
  });
  it("validates Canadian postal codes", () => {
    for (const postalCode of ["T2P 1J9", "t2p1j9"]) expect(detailsSchema.safeParse({ ...details, postalCode }).success).toBe(true);
    for (const postalCode of ["90210", "D2P 1J9", "T2P 1D9"]) expect(detailsSchema.safeParse({ ...details, postalCode }).success).toBe(false);
  });
  it("requires a name and address", () => {
    expect(detailsSchema.safeParse({ ...details, name: "" }).success).toBe(false);
    expect(detailsSchema.safeParse({ ...details, address: "" }).success).toBe(false);
  });
});
describe("quote handoff", () => {
  it("preserves service, frequency, rooms, extras and total", () => {
    const input = { service: "deep", frequency: "weekly", bedrooms: 3, bathrooms: 2, extras: ["oven", "fridge"] };
    const quote = normalizeQuoteSearch(input);
    expect(quote).toEqual(input);
    expect(calculateQuote(quote).total).toBe(388.12);
  });
  it("sanitizes invalid selections and clamps room counts", () => {
    expect(normalizeQuoteSearch({ service: "unknown", frequency: "invalid", bedrooms: -2, bathrooms: 99, extras: ["oven", "bad", "oven"] })).toEqual({ service: "standard", frequency: "once", bedrooms: 1, bathrooms: 6, extras: ["oven"] });
  });
});