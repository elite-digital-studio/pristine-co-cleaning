import { describe, expect, it } from "vitest";
import { requestSchema, seedLeads, updateLead } from "@/lib/leads";
const details = { name: "Sam", contact: "sam@example.com", preferredStart: "2026-W50" };
describe("quote requests", () => {
  const schema = requestSchema(new Date("2026-12-01T12:00:00Z"));
  it("requires a name", () => {
    expect(schema.safeParse({ ...details, name: "" }).success).toBe(false);
  });
  it("accepts email or Canadian phone", () => {
    for (const contact of ["sam@example.com", "(780) 555-0187", "+1 780-555-0187"])
      expect(schema.safeParse({ ...details, contact }).success).toBe(true);
    expect(schema.safeParse({ ...details, contact: "bad" }).success).toBe(false);
  });
  it("requires a current or future valid ISO start week", () => {
    expect(schema.safeParse(details).success).toBe(true);
    for (const preferredStart of ["", "2026-W01", "2026-W99", "2025-W53"])
      expect(schema.safeParse({ ...details, preferredStart }).success).toBe(false);
  });
  it("seeds four leads and changes only the selected lead status", () => {
    const leads = seedLeads();
    expect(leads).toHaveLength(4);
    const changed = updateLead(leads, "sample-0", { status: "Contacted" });
    expect(changed.find((lead) => lead.id === "sample-0")?.status).toBe("Contacted");
    expect(leads.find((lead) => lead.id === "sample-0")?.status).toBe("New");
    expect(changed.find((lead) => lead.id === "sample-1")?.status).toBe("New");
  });
  it("edits owner notes without changing price", () => {
    const leads = seedLeads();
    const changed = updateLead(leads, "sample-0", { notes: "Call tomorrow" });
    expect(changed.find((lead) => lead.id === "sample-0")?.notes).toBe("Call tomorrow");
    expect(changed.find((lead) => lead.id === "sample-0")?.total).toBe(
      leads.find((lead) => lead.id === "sample-0")?.total,
    );
  });
});
