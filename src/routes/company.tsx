import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "Company profile | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Company details, licences and history for Kaitori Shouten, a second-hand dealer operating four Tokyo counters and a nationwide mail-in service.",
      },
      { property: "og:title", content: "Company profile | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Company details, licences and history for Kaitori Shouten.",
      },
    ],
  }),
  component: CompanyPage,
});

const rows: [string, string][] = [
  ["Company name", "Kaitori Shouten Co., Ltd. (demo)"],
  ["Representative", "Kenji Morita, President"],
  ["Founded", "12 April 2013"],
  ["Capital", "¥50,000,000"],
  ["Employees", "184 (including part-time staff)"],
  ["Head office", "2-1-14 Akabane, Kita-ku, Tokyo 115-0045"],
  ["Business", "Second-hand purchase and sale of mobile devices, electronics, cameras, watches and spirits"],
  ["Licence", "Tokyo Metropolitan Public Safety Commission No. 000000000000 (demo)"],
  ["Banks", "Demo Bank Akabane Branch / Sample Trust Bank Shinjuku Branch"],
];

const timeline = [
  { year: "2013", text: "Founded in Akabane as a single-counter mobile phone buyback shop." },
  { year: "2016", text: "Shin-Okubo store opens with multilingual staff for overseas customers." },
  { year: "2019", text: "Nationwide mail-in service launches with free shipping both ways." },
  { year: "2022", text: "Ikebukuro and Akihabara counters open; camera desk established." },
  { year: "2024", text: "Corporate buyback desk launches for fleet retirement projects." },
  { year: "2026", text: "eKYC identity verification cuts mail-in payout time to one business day." },
];

function CompanyPage() {
  return (
    <>
      <PageHeader
        title="Company profile"
        lead="A licensed second-hand dealer buying phones, electronics and luxury goods since 2013."
        crumbs={[{ label: "Company" }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <dl className="overflow-hidden rounded-lg border border-border text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex border-b border-border last:border-0">
              <dt className="w-44 shrink-0 bg-band px-4 py-3 text-muted-foreground">{label}</dt>
              <dd className="px-4 py-3">{value}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-base font-bold">History</h2>
        <ol className="mt-4 space-y-4 border-l border-border pl-6">
          {timeline.map((entry) => (
            <li key={entry.year} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
              <p className="text-sm font-bold">{entry.year}</p>
              <p className="text-sm text-muted-foreground">{entry.text}</p>
            </li>
          ))}
        </ol>

        <p className="mt-12 rounded-lg bg-band p-5 text-xs text-muted-foreground">
          This site is a fictional demonstration build. Company details, licence numbers, prices
          and news items are invented and do not describe a real business.
        </p>
      </div>
    </>
  );
}
