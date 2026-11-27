import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { meta, PageHeader } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/faq")({
  head: () => meta("FAQ — Elite Clean Co. (concept)", "Answers about the Elite Clean Co. concept: sample pricing, the scheduling demo and data."),
  component: Faq,
});

const FAQS = [
  ["Is Elite Clean Co. a real company?", "No. It's a fictional brand created by Elite Digital Studio to demonstrate website design and interaction. There are no cleaners, locations or customers."],
  ["Are the prices real?", "They are sample CAD rates chosen to illustrate transparent pricing: a $89 base visit fee, $25 per bedroom, $30 per bathroom, multipliers for deep (×1.6) and move-out (×1.9) cleans, and 13% HST shown as an example."],
  ["How do recurring discounts work in the calculator?", "Monthly saves 5%, every two weeks saves 10% and weekly saves 15%. Discounts apply to the cleaning portion only, not add-ons."],
  ["Does the scheduling demo book anything?", "No. Choosing a slot and confirming only shows a demo confirmation in your browser. Nothing is sent, stored or charged."],
  ["Do you collect any personal information?", "No. The demo never asks for your name, email, phone or address, and nothing you enter leaves your browser."],
  ["Can I contact Elite Clean Co.?", "There's no contact information because the business doesn't exist. To discuss the design itself, reach out to Elite Digital Studio through its own channels."],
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
