import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { useLeadInbox } from "@/components/site/LeadInbox";
import { STATUSES, type Lead, type LeadStatus } from "@/lib/leads";
import { FREQUENCIES, SERVICE_TYPES, formatCAD } from "@/lib/quote";
export const Route = createFileRoute("/owner")({
  head: () =>
    meta(
      "Owner’s quote inbox — Pristine & Co.",
      "A session-only demonstration of incoming cleaning quotes, editable request statuses and owner notes.",
    ),
  component: Owner,
});
function Owner() {
  const { leads, edit } = useLeadInbox();
  const [filter, setFilter] = useState<LeadStatus | "All">("All");
  const visible = leads
    .filter((lead) => filter === "All" || lead.status === filter)
    .sort((a, b) => b.createdAt - a.createdAt);
  const controls = (lead: Lead) => (
    <div className="space-y-3">
      <label className="block text-xs font-semibold">
        Status
        <select
          aria-label={`Status for ${lead.name}`}
          value={lead.status}
          onChange={(e) => {
            const value = e.target.value;
            if (value === "New" || value === "Contacted" || value === "Booked")
              edit(lead.id, { status: value });
          }}
          className="field mt-1 text-sm"
        >
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold">
        Notes
        <textarea
          aria-label={`Notes for ${lead.name}`}
          value={lead.notes}
          onChange={(e) => edit(lead.id, { notes: e.target.value })}
          className="field mt-1 min-h-20 text-sm"
          maxLength={1000}
          placeholder="Add a note…"
        />
      </label>
    </div>
  );
  const time = (lead: Lead) =>
    new Date(lead.createdAt).toLocaleString("en-CA", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Edmonton",
    });
  return (
    <>
      <PageHeader
        eyebrow="Owner’s view"
        title="Quote requests"
        intro="This is what the business owner sees when a quote comes in (demo data)."
      />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div aria-label="Filter quote requests" className="mb-7 flex flex-wrap gap-2">
          {(["All", ...STATUSES] as const).map((status) => (
            <Button
              key={status}
              variant={filter === status ? "default" : "outline"}
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
            >
              {status}{" "}
              <span>
                {leads.filter((lead) => status === "All" || lead.status === status).length}
              </span>
            </Button>
          ))}
        </div>
        {visible.length === 0 && (
          <p role="status" className="py-12 text-center text-muted-foreground">
            No {filter.toLowerCase()} requests.
          </p>
        )}
        <div className="grid gap-4 md:hidden">
          {visible.map((lead) => (
            <article key={lead.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex justify-between gap-3">
                <h2 className="text-xl">{lead.name}</h2>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                  {lead.status}
                </span>
              </div>
              <p className="mt-1 break-all text-sm text-muted-foreground">{lead.contact}</p>
              <p className="mt-2 text-xs text-muted-foreground">{time(lead)}</p>
              <p className="mt-4 font-semibold">
                {SERVICE_TYPES[lead.input.service].label} · {lead.input.bedrooms} bed /{" "}
                {lead.input.bathrooms} bath
              </p>
              <p className="mt-1 text-sm">
                {FREQUENCIES[lead.input.frequency].label} · Start {lead.preferredStart}
              </p>
              <p className="my-4 text-2xl font-extrabold text-primary">{formatCAD(lead.total)}</p>
              {controls(lead)}
            </article>
          ))}
        </div>
        {visible.length > 0 && (
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {[
                    "Name / time",
                    "Clean / home",
                    "Frequency / start",
                    "Price incl. GST",
                    "Status / notes",
                  ].map((label) => (
                    <th key={label} className="p-3 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((lead) => (
                  <tr key={lead.id} className="border-b border-border align-top">
                    <td className="p-3">
                      <p className="font-bold">{lead.name}</p>
                      <p className="mt-1 max-w-44 break-all text-xs text-muted-foreground">
                        {lead.contact}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">{time(lead)}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-semibold">{SERVICE_TYPES[lead.input.service].label}</p>
                      <p className="mt-1">
                        {lead.input.bedrooms} bed / {lead.input.bathrooms} bath
                      </p>
                    </td>
                    <td className="p-3">
                      <p>{FREQUENCIES[lead.input.frequency].label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{lead.preferredStart}</p>
                    </td>
                    <td className="p-3 text-lg font-extrabold text-primary">
                      {formatCAD(lead.total)}
                    </td>
                    <td className="w-52 p-3">{controls(lead)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
