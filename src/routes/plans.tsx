import { createFileRoute } from "@tanstack/react-router";
import { meta, PageHeader } from "@/components/site/SiteLayout";
import { PlansGrid } from "@/components/site/PlansGrid";
export const Route = createFileRoute("/plans")({
  head: () =>
    meta(
      "Recurring cleaning plans — Pristine & Co.",
      "Save 20% weekly, 15% every two weeks or 10% monthly on home cleaning in Edmonton, Sherwood Park and St. Albert.",
    ),
  component: Plans,
});
function Plans() {
  return (
    <>
      <PageHeader
        eyebrow="Recurring plans"
        title="A fresh home, on repeat."
        intro="Choose your rhythm. Recurring discounts apply to cleaning, with add-ons priced separately."
      />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <PlansGrid />
      </section>
    </>
  );
}
