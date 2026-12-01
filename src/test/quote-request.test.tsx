import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeadInboxProvider, useLeadInbox } from "@/components/site/LeadInbox";
import { QuoteRequest } from "@/components/site/QuoteRequest";
import { currentWeek } from "@/lib/leads";
function Inbox() {
  const { leads, edit } = useLeadInbox();
  return (
    <>
      {leads.map((lead) => (
        <div key={lead.id}>
          {lead.name} {lead.status} {lead.total}
          <button onClick={() => edit(lead.id, { status: "Contacted" })}>
            Contact {lead.name}
          </button>
        </div>
      ))}
    </>
  );
}
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe("session quote inbox", () => {
  it("adds a quote only in React state, clears the form and updates status", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const storageSpy = vi.spyOn(Storage.prototype, "setItem");
    render(
      <LeadInboxProvider>
        <QuoteRequest
          input={{ bedrooms: 2, bathrooms: 1, service: "standard", frequency: "once", extras: [] }}
        />
        <Inbox />
      </LeadInboxProvider>,
    );
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Session Guest" } });
    fireEvent.change(screen.getByLabelText("Phone or email"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Preferred start week"), {
      target: { value: currentWeek() },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send my quote" }));
    expect(screen.getByText(/Session Guest New 177.45/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Contact Session Guest" }));
    expect(screen.getByText(/Session Guest Contacted 177.45/)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(storageSpy).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Start another quote" }));
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Phone or email")).toHaveValue("");
    expect(screen.getByLabelText("Preferred start week")).toHaveValue("");
  });
});
