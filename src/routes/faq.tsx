import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BASE_FEE, PER_BEDROOM, PER_BATHROOM, GST_RATE, FREQUENCIES, SERVICE_TYPES } from "@/lib/quote";
import { meta, PageHeader } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/faq")({
  head: () => meta("FAQ — Elite Clean Co. (concept)", "Answers about the Elite Clean Co. concept: sample pricing, the scheduling demo and data."),
  component: Faq,
});

const FAQS = [
  ["Is Elite Clean Co. a real company?", "No. It's a fictional brand created by Elite Digital Studio to demonstrate website design and interaction. There are no cleaners, locations or customers."],
  ["Are the prices real?", `They are sample CAD rates chosen to illustrate transparent pricing: a $${BASE_FEE} base visit fee, $${PER_BEDROOM} per bedroom, $${PER_BATHROOM} per bathroom, multipliers for deep (×${SERVICE_TYPES.deep.multiplier}) and move-out (×${SERVICE_TYPES.move.multiplier}) cleans, and Alberta GST of ${GST_RATE * 100}%.`],
  ["How do recurring discounts work in the calculator?", `Monthly saves ${FREQUENCIES.monthly.discount * 100}%, every two weeks saves ${FREQUENCIES.biweekly.discount * 100}% and weekly saves ${FREQUENCIES.weekly.discount * 100}%. Discounts apply to the cleaning portion only, not add-ons.`],
  ["Does the scheduling demo book anything?", "No. Choosing a slot and confirming only shows a demo confirmation in your browser. Nothing is sent, stored or charged."],
  ["Do you collect any personal information?", "No information is sent or stored. The details fields are only held temporarily in this page while you try the demo and are cleared on confirmation, reset or leaving the page. Please use made-up details."],
  ["Can I contact Elite Clean Co.?", "The displayed (403) 555-0142 number is fictional, not a working business contact. Sample testimonials, trust badges and the guarantee are illustrative, not real reviews or credentials."],
] as const;

function Faq() {
  return (
    <>
      <PageHeader eyebrow="FAQ" title="Questions, answered honestly" intro="Everything you might wonder about this concept site." />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-6">
          {FAQS.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
