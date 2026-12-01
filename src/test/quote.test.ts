import { describe, expect, it } from "vitest";
import { calculateQuote, quoteSavings, FREQUENCIES } from "@/lib/quote";

describe("calculateQuote", () => {
  it("standard one-time: base 89 + 2×25 + 1×30 = 169, plus 5% Alberta GST", () => {
    const q = calculateQuote({
      bedrooms: 2,
      bathrooms: 1,
      service: "standard",
      frequency: "once",
      extras: [],
    });
    expect(q.subtotal).toBe(169);
    expect(q.tax).toBe(8.45);
    expect(q.total).toBe(177.45);
  });
  it("starts at $144 before tax for 1 bedroom and 1 bathroom", () => {
    expect(
      calculateQuote({
        bedrooms: 1,
        bathrooms: 1,
        service: "standard",
        frequency: "once",
        extras: [],
      }).subtotal,
    ).toBe(144);
  });
  it("clamps bedrooms to a minimum of 1", () => {
    expect(
      calculateQuote({
        bedrooms: 0,
        bathrooms: 1,
        service: "standard",
        frequency: "once",
        extras: [],
      }).subtotal,
    ).toBe(144);
  });
  it("deep clean multiplies cleaning by 1.6 and extras are added flat", () => {
    const q = calculateQuote({
      bedrooms: 2,
      bathrooms: 1,
      service: "deep",
      frequency: "once",
      extras: ["oven"],
    });
    expect(q.subtotal).toBe(305.4);
  });
  it("weekly discount of 20% applies to cleaning only, not extras", () => {
    const q = calculateQuote({
      bedrooms: 2,
      bathrooms: 1,
      service: "standard",
      frequency: "weekly",
      extras: ["fridge"],
    });
    expect(q.subtotal).toBe(165.2);
  });
});

describe("recurring savings", () => {
  const input = { bedrooms: 2, bathrooms: 1, service: "standard", extras: ["fridge"] } as const;
  it("monthly saves 10% on cleaning, not the $30 fridge extra", () => {
    expect(FREQUENCIES.monthly.discount).toBe(0.1);
    expect(
      calculateQuote({ ...input, extras: [...input.extras], frequency: "monthly" }).subtotal,
    ).toBe(182.1);
    expect(quoteSavings({ ...input, extras: [...input.extras], frequency: "monthly" })).toBe(17.74);
  });
  it("every two weeks saves 15% on cleaning", () => {
    expect(FREQUENCIES.biweekly.discount).toBe(0.15);
    expect(
      calculateQuote({ ...input, extras: [...input.extras], frequency: "biweekly" }).subtotal,
    ).toBe(173.65);
    expect(quoteSavings({ ...input, extras: [...input.extras], frequency: "biweekly" })).toBe(
      26.62,
    );
  });
  it("weekly saves 20% on cleaning", () => {
    expect(FREQUENCIES.weekly.discount).toBe(0.2);
    expect(quoteSavings({ ...input, extras: [...input.extras], frequency: "weekly" })).toBe(35.49);
  });
});
