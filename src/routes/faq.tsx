import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { faqGroups } from "@/data/site";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Frequently asked questions | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Answers on identity checks, payment timing, shipping, cancellations and how our buyback prices are set.",
      },
      { property: "og:title", content: "Frequently asked questions | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Identity checks, payment timing, shipping and cancellations explained.",
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <>
      <PageHeader
        title="Frequently asked questions"
        lead="If your question is not covered here, call your nearest store or use the enquiry form."
        crumbs={[{ label: "FAQ" }]}
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        {faqGroups.map((group) => (
          <section key={group.topic}>
            <h2 className="mb-3 text-base font-bold">{group.topic}</h2>
            <Accordion type="single" collapsible className="rounded-lg border border-border px-4">
              {group.items.map((item, i) => (
                <AccordionItem key={item.question} value={`${group.topic}-${i}`}>
                  <AccordionTrigger className="text-left text-sm">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
      </div>
    </>
  );
}
