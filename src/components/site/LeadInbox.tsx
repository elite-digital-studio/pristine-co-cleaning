import { createContext, useContext, useState, type ReactNode } from "react";
import { seedLeads, updateLead, type Lead } from "@/lib/leads";
import { calculateQuote, type QuoteInput } from "@/lib/quote";
interface Inbox {
  leads: Lead[];
  add: (
    details: { name: string; contact: string; preferredStart: string },
    input: QuoteInput,
  ) => void;
  edit: (id: string, change: Partial<Pick<Lead, "status" | "notes">>) => void;
}
const InboxContext = createContext<Inbox | null>(null);
export function LeadInboxProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState(seedLeads);
  const add: Inbox["add"] = (details, input) =>
    setLeads((previous) => [
      {
        ...details,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        input: { ...input, extras: [...input.extras] },
        total: calculateQuote(input).total,
        status: "New",
        notes: "",
      },
      ...previous,
    ]);
  const edit: Inbox["edit"] = (id, change) =>
    setLeads((previous) => updateLead(previous, id, change));
  return <InboxContext.Provider value={{ leads, add, edit }}>{children}</InboxContext.Provider>;
}
export function useLeadInbox() {
  const inbox = useContext(InboxContext);
  if (!inbox) throw new Error("Quote requests require the session inbox provider.");
  return inbox;
}
