import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQS } from "@/lib/faq";
export function FaqAssistant() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState<number | null>(null);
  const selected = question === null ? undefined : FAQS[question];
  return (
    <div className="assistant-position fixed right-4 z-50">
      {open && (
        <section
          id="faq-assistant"
          role="dialog"
          aria-label="Questions"
          className="mb-3 max-h-[55dvh] w-[min(22rem,calc(100vw-2rem))] overflow-auto rounded-2xl border border-border bg-card p-5 shadow-soft"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl">Questions?</h2>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Close questions"
              onClick={() => setOpen(false)}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <p className="mb-4 text-xs text-muted-foreground">Scripted assistant demo</p>
          <div className="grid gap-2">
            {FAQS.map((faq, index) => (
              <Button
                key={faq.question}
                variant={question === index ? "default" : "outline"}
                className="h-auto min-h-11 justify-start whitespace-normal text-left"
                onClick={() => setQuestion(index)}
              >
                {faq.question}
              </Button>
            ))}
          </div>
          {selected && (
            <p role="status" className="mt-4 rounded-xl bg-secondary p-4 text-sm leading-relaxed">
              {selected.answer}
            </p>
          )}
        </section>
      )}
      <Button
        className="ml-auto flex shadow-soft"
        aria-expanded={open}
        aria-controls="faq-assistant"
        onClick={() => setOpen((old) => !old)}
      >
        <MessageCircle aria-hidden="true" />
        Questions?
      </Button>
    </div>
  );
}
