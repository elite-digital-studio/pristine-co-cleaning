import { Link } from "@tanstack/react-router";
import { Check, Repeat2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREQUENCIES, calculateQuote, formatCAD } from "@/lib/quote";
export function PlansGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {(["weekly", "biweekly", "monthly"] as const).map((frequency) => (
        <article
          key={frequency}
          className={`flex flex-col rounded-2xl border p-6 ${frequency === "biweekly" ? "border-primary bg-secondary" : "border-border bg-card"}`}
        >
          <Repeat2 className="mb-4 text-primary" aria-hidden="true" />
          <h3 className="text-2xl">{FREQUENCIES[frequency].label}</h3>
          <p className="mt-3 text-4xl font-extrabold text-primary">
            {FREQUENCIES[frequency].discount * 100}% off
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Cleaning portion of every visit</p>
          <p className="mt-5 font-semibold">
            From{" "}
            {formatCAD(
              calculateQuote({
                bedrooms: 1,
                bathrooms: 1,
                service: "standard",
                frequency,
                extras: [],
              }).total,
            )}{" "}
            / visit including GST
          </p>
          <ul className="my-6 flex-1 space-y-3 text-sm">
            {[
              "Kitchen and bathrooms refreshed",
              "Dusting, vacuuming and mopping",
              "Fragrance-free supplies",
              "Choose any service tier",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <Button asChild variant={frequency === "biweekly" ? "default" : "outline"}>
            <Link to="/quote" search={{ frequency }}>
              Choose {FREQUENCIES[frequency].label.toLowerCase()}
            </Link>
          </Button>
        </article>
      ))}
    </div>
  );
}
