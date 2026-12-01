import { useId, useRef, useState } from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLeadInbox } from "@/components/site/LeadInbox";
import { requestSchema } from "@/lib/leads";
import type { QuoteInput } from "@/lib/quote";
export function QuoteRequest({
  input,
  heading = "Send my quote",
}: {
  input: QuoteInput;
  heading?: string;
}) {
  const id = useId();
  const { add } = useLeadInbox();
  const [details, setDetails] = useState({ name: "", contact: "", preferredStart: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  if (sent)
    return (
      <section role="status" className="rounded-2xl border border-border bg-secondary p-6">
        <CheckCircle2 className="mb-3 text-primary" aria-hidden="true" />
        <h2 className="text-xl">
          Thanks! We'll confirm your price within one business day. Demo: nothing was sent.
        </h2>
        <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>
          Start another quote
        </Button>
      </section>
    );
  return (
    <form
      ref={form}
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = requestSchema().safeParse(details);
        if (!parsed.success) {
          const next: Record<string, string> = {};
          for (const issue of parsed.error.issues) {
            const key = String(issue.path[0]);
            if (!next[key]) next[key] = issue.message;
          }
          setErrors(next);
          const first = parsed.error.issues[0]?.path[0];
          if (typeof first === "string")
            form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
          return;
        }
        add(parsed.data, input);
        setDetails({ name: "", contact: "", preferredStart: "" });
        setErrors({});
        setSent(true);
      }}
    >
      <h2 className="text-2xl">{heading}</h2>
      {(
        [
          { key: "name", label: "Name", type: "text", placeholder: "Your name" },
          {
            key: "contact",
            label: "Phone or email",
            type: "text",
            placeholder: "(780) 555-0187 or you@example.com",
          },
          { key: "preferredStart", label: "Preferred start week", type: "week", placeholder: "" },
        ] as const
      ).map((field) => (
        <div key={field.key}>
          <label htmlFor={`${id}-${field.key}`} className="mb-1.5 block text-sm font-semibold">
            {field.label}
          </label>
          <input
            id={`${id}-${field.key}`}
            name={field.key}
            type={field.type}
            placeholder={field.placeholder}
            value={details[field.key]}
            onChange={(e) => setDetails((old) => ({ ...old, [field.key]: e.target.value }))}
            aria-invalid={Boolean(errors[field.key])}
            aria-describedby={errors[field.key] ? `${id}-${field.key}-error` : undefined}
            className="field"
          />
          {errors[field.key] && (
            <p id={`${id}-${field.key}-error`} className="mt-1 text-sm text-destructive">
              {errors[field.key]}
            </p>
          )}
        </div>
      ))}
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm text-destructive">
          Please check the highlighted details.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit">
          Send my quote <ArrowRight aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setDetails({ name: "", contact: "", preferredStart: "" });
            setErrors({});
          }}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
