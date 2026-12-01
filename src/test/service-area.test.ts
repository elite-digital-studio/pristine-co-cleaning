import { describe, expect, it } from "vitest";
import { checkServiceArea } from "@/lib/service-area";
describe("service area", () => {
  it("accepts Edmonton T5 and T6 postal codes", () => {
    expect(checkServiceArea("T5J 1N9")).toBe("covered");
    expect(checkServiceArea("t6a1a1")).toBe("covered");
  });
  it("accepts Sherwood Park T8A through T8H", () => {
    for (const prefix of ["T8A", "T8B", "T8C", "T8E", "T8G", "T8H"])
      expect(checkServiceArea(`${prefix} 1A1`)).toBe("covered");
  });
  it("accepts St. Albert T8N", () => {
    expect(checkServiceArea("T8N 1A1")).toBe("covered");
  });
  it("rejects valid postal codes outside the area", () => {
    expect(checkServiceArea("T2P 1J9")).toBe("outside");
    expect(checkServiceArea("T8L 1A1")).toBe("outside");
  });
  it("validates Canadian format before checking coverage", () => {
    for (const value of ["T5", "T8D 1A1", "90210", "T5J 1D9", "D5J 1N9", ""])
      expect(checkServiceArea(value)).toBe("invalid");
  });
});
