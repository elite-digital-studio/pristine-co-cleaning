import { describe, expect, it } from "vitest";
import { calculateQuote } from "@/lib/quote";

describe("calculateQuote", () => {
  it("standard one-time: base 89 + 2×25 + 1×30 = 169, plus 13% HST", () => {
    const q = calculateQuote({ bedrooms: 2, bathrooms: 1, service: "standard", frequency: "once", extras: [] });
    expect(q.subtotal).toBe(169);
    expect(q.tax).toBe(21.97);
    expect(q.total).toBe(190.97);
  });
  it("deep clean multiplies cleaning by 1.6 and extras are added flat", () => {
    const q = calculateQuote({ bedrooms: 2, bathrooms: 1, service: "deep", frequency: "once", extras: ["oven"] });
    expect(q.subtotal).toBe(305.4);
  });
  it("weekly discount of 15% applies to cleaning only, not extras", () => {
    const q = calculateQuote({ bedrooms: 2, bathrooms: 1, service: "standard", frequency: "weekly", extras: ["fridge"] });
    expect(q.subtotal).toBe(173.65);
  });
});
