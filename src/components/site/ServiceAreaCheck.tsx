import { useId, useState } from "react";
import { MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkServiceArea } from "@/lib/service-area";
import { QuoteRequest } from "@/components/site/QuoteRequest";
import type { QuoteInput } from "@/lib/quote";
const defaultInput: QuoteInput = {
  service: "standard",
  frequency: "once",
  bedrooms: 2,
  bathrooms: 1,
  extras: [],
};
export function ServiceAreaCheck({ input = defaultInput }: { input?: QuoteInput }) {
  const id = useId();
  const [postal, setPostal] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkServiceArea> | null>(null);
  return (
    <section className="space-y-4" aria-labelledby={`${id}-title`}>
      <div className="flex items-center gap-2">
        <MapPin className="text-primary" aria-hidden="true" />
        <h2 id={`${id}-title`} className="text-2xl">
          Do you clean in my area?
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">Edmonton · Sherwood Park · St. Albert</p>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(checkServiceArea(postal));
        }}
      >
        <div className="min-w-0 flex-1">
          <label className="mb-1.5 block text-sm font-semibold" htmlFor={`${id}-postal`}>
            Postal code
          </label>
          <input
            id={`${id}-postal`}
            className="field uppercase"
            placeholder="T5J 1N9"
            value={postal}
            onChange={(e) => {
              setPostal(e.target.value);
              setResult(null);
            }}
            aria-invalid={result === "invalid"}
            aria-describedby={result ? `${id}-result` : undefined}
            maxLength={7}
            autoComplete="off"
          />
        </div>
        <Button type="submit">
          Check area <ArrowRight aria-hidden="true" />
        </Button>
      </form>
      {result && (
        <p
          id={`${id}-result`}
          role="status"
          className={
            result === "invalid" ? "text-sm text-destructive" : "font-semibold text-primary"
          }
        >
          {result === "invalid"
            ? "Enter a Canadian postal code, such as T5J 1N9."
            : result === "covered"
              ? "Yes, we clean in your area."
              : "Not yet. Leave your details and we'll let you know."}
        </p>
      )}
      {result === "outside" && <QuoteRequest input={input} heading="Let me know when you arrive" />}
    </section>
  );
}
