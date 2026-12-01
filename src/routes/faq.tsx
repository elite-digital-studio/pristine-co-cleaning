import { createFileRoute } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQS } from "@/lib/faq";
import { meta, PageHeader } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/faq")({
  head: () =>
    meta(
      "Cleaning FAQ — Pristine & Co.",
      "Answers about cleaning prices, fragrance-free supplies, pets, access and cancellations.",
    ),
  component: Faq,
});

function Faq() {
  return (
    <>
      <PageHeader
        eyebrow="FAQ"
        title="A few good questions"
        intro="Cleaning prices, supplies and the details that matter."
      />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Accordion
          type="single"
          collapsible
          className="rounded-2xl border border-border bg-card px-6"
        >
          {FAQS.map(({ question: q, answer: a }, i) => (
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
