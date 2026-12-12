import { JsonLd } from "./JsonLd";

export type FaqItem = { question: string; answer: string };

/** FAQPage JSON-LD built from the same items the page shows, so the two never drift. */
export function faqJsonLd(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** Server-rendered FAQ block with matching FAQPage structured data. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className="rounded-xl border border-border/50 p-6">
      <JsonLd data={faqJsonLd(items)} />
      <h2 className="mb-4 text-xl font-semibold">Frequently asked questions</h2>
      <dl className="space-y-4">
        {items.map(({ question, answer }) => (
          <div key={question}>
            <dt className="font-medium">{question}</dt>
            <dd className="mt-1 text-foreground/70">{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
