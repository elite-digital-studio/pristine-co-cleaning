import { BASE_FEE, PER_BEDROOM, PER_BATHROOM, GST_RATE } from "@/lib/quote";
export const FAQS = [
  {
    question: "How does pricing work?",
    answer: `Your price starts with a $${BASE_FEE} visit fee, $${PER_BEDROOM} per bedroom and $${PER_BATHROOM} per bathroom. Your service tier, recurring discount and add-ons are itemized. Every total includes ${GST_RATE * 100}% Alberta GST.`,
  },
  {
    question: "Do you bring supplies?",
    answer:
      "We bring fragrance-free cleaning supplies and equipment. Let us know about sensitive surfaces or product preferences before your visit.",
  },
  {
    question: "What about pets?",
    answer:
      "Pets are welcome! Please secure them in a comfortable room during cleaning and let us know about any special arrangements.",
  },
  {
    question: "How do keys and access work?",
    answer:
      "You can be home or arrange access ahead of your visit. Access details would be agreed directly with the team, not through this demo.",
  },
  {
    question: "Can I cancel or reschedule?",
    answer:
      "Please give at least 24 hours’ notice if your plans change so we can arrange another visit.",
  },
] as const;
