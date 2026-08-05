import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy | Kaitori Shouten" },
      {
        name: "description",
        content:
          "How Kaitori Shouten collects, uses and retains personal data from buyback customers, including identity verification records.",
      },
      { property: "og:title", content: "Privacy policy | Kaitori Shouten" },
      {
        property: "og:description",
        content: "How we collect, use and retain customer personal data.",
      },
    ],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    heading: "1. Information we collect",
    body: [
      "We collect your name, address, date of birth, phone number, email address and a copy of an accepted identification document when you sell items to us. Bank details are collected only for mail-in payments.",
      "Assessment records include device serial numbers, IMEI numbers and photographs taken during inspection.",
    ],
  },
  {
    heading: "2. Purpose of use",
    body: [
      "Personal data is used to complete the purchase, to meet our record-keeping duties as a licensed second-hand dealer, to respond to enquiries, and to prevent fraud.",
      "We do not use identity verification data for marketing.",
    ],
  },
  {
    heading: "3. Retention",
    body: [
      "Transaction and identity records are retained for the statutory period applicable to second-hand dealers, after which they are securely destroyed.",
    ],
  },
  {
    heading: "4. Disclosure to third parties",
    body: [
      "We do not share personal data with third parties except where required by law, requested by police in connection with a stolen goods investigation, or necessary for payment processing and delivery.",
    ],
  },
  {
    heading: "5. Your rights",
    body: [
      "You may request disclosure, correction, suspension of use or deletion of your personal data by contacting our enquiry desk. We respond within a reasonable period after verifying your identity.",
    ],
  },
  {
    heading: "6. Cookies and analytics",
    body: [
      "This website uses cookies to remember your reservation contents and to measure aggregate traffic. You can disable cookies in your browser, though your reservation will not persist between visits.",
    ],
  },
];

function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        lead="Last updated 1 April 2026."
        crumbs={[{ label: "Privacy policy" }]}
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
