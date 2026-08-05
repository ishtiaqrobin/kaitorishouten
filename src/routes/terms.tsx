import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of buyback | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Conditions covering quoted prices, identity verification, cancellations, returns and items we cannot accept.",
      },
      { property: "og:title", content: "Terms of buyback | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Quoted prices, cancellations, returns and items we cannot accept.",
      },
    ],
  }),
  component: TermsPage,
});

const sections = [
  {
    heading: "1. Quoted prices",
    body: [
      "Prices shown on this site apply to items in the stated condition and are held for seven days from the date of reservation. Prices may change without notice outside that window.",
      "The final price is determined after physical assessment. Where the actual condition differs from the declared condition, we present a revised offer before proceeding.",
    ],
  },
  {
    heading: "2. Eligibility",
    body: [
      "Sellers must be 18 or older and present a valid identification document. Purchases from minors require written consent from a guardian.",
      "We cannot purchase items that are not yours to sell, are subject to a carrier payment lock, or are reported lost or stolen.",
    ],
  },
  {
    heading: "3. Cancellation and returns",
    body: [
      "You may decline our offer at any point before payment. Mail-in items are returned free of charge within three business days of your decision.",
      "Once payment is issued the sale is final, except where required otherwise by the Specified Commercial Transactions Act.",
    ],
  },
  {
    heading: "4. Data on your devices",
    body: [
      "Please back up and erase your data, disable Find My and remove any account lock before sending a device. We wipe devices on intake but cannot recover data erased in the process.",
    ],
  },
  {
    heading: "5. Items we cannot accept",
    body: [
      "Counterfeit goods, devices with unpaid instalments, items missing safety certification, and any goods whose sale is restricted by law.",
    ],
  },
  {
    heading: "6. Liability",
    body: [
      "Our liability for loss or damage in transit is limited to the carrier's declared value coverage. We recommend using the prepaid label we supply so that coverage applies.",
    ],
  },
];

function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms of buyback"
        lead="Last updated 1 April 2026."
        crumbs={[{ label: "Terms" }]}
      />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-12">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-base font-bold">{section.heading}</h2>
            <div className="mt-2 space-y-3 text-sm leading-7 text-muted-foreground">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
        <p className="rounded-lg bg-band p-5 text-xs text-muted-foreground">
          Demonstration content for a fictional company. Not legal advice.
        </p>
      </div>
    </>
  );
}
