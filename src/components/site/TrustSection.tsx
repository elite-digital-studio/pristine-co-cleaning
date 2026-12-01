import { BadgeCheck, Leaf, ShieldCheck, Star, UserCheck } from "lucide-react";

const BADGES = [
  { icon: ShieldCheck, label: "Insured & bonded" },
  { icon: UserCheck, label: "Background-checked cleaners" },
  { icon: BadgeCheck, label: "24-hour re-clean guarantee" },
  { icon: Leaf, label: "Eco-friendly supplies" },
];
const TESTIMONIALS = [
  {
    name: "Priya S., Edmonton",
    text: "The kitchen felt fresh again, and every detail was taken care of.",
  },
  {
    name: "James L., Sherwood Park",
    text: "Clear pricing and a beautifully clean home. A little less on my to-do list.",
  },
  {
    name: "Maya R., St. Albert",
    text: "The extra care around the bathrooms made all the difference.",
  },
];

export function TrustSection({ compact = false }: { compact?: boolean }) {
  return (
    <section
      className="border-y border-border bg-brand-soft"
      aria-label="Sample trust and guarantee"
    >
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${compact ? "py-8" : "py-12"}`}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <span className="text-sm font-semibold">{label}</span>
                <p className="mt-1 text-xs text-muted-foreground">sample badge</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className={`mt-8 grid gap-4 ${compact ? "lg:grid-cols-3" : "sm:grid-cols-3"}`}
          aria-label="Sample reviews"
        >
          {TESTIMONIALS.map((review) => (
            <article key={review.name} className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-semibold text-muted-foreground">Sample review</p>
              <div
                className="mt-3 flex gap-1 text-primary"
                role="img"
                aria-label="5 out of 5 stars"
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-3 text-sm">“{review.text}”</blockquote>
              <p className="mt-3 text-sm font-semibold text-brand-deep">{review.name}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex items-start gap-4 border-t border-border pt-6">
          <BadgeCheck className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-semibold text-brand-deep">Our guarantee</h2>
            <p className="mt-2 text-sm">
              Not happy with an area? Tell us within 24 hours and we re-clean it free.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
