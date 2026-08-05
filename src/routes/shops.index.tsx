import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { stores } from "@/data/site";

export const Route = createFileRoute("/shops/")({
  head: () => ({
    meta: [
      { title: "Store locations & opening hours | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Four Tokyo buyback counters in Akabane, Shin-Okubo, Ikebukuro and Akihabara, plus the Saitama mail-in centre.",
      },
      { property: "og:title", content: "Store locations | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Tokyo buyback counters with walk-in assessment and cash on the spot.",
      },
    ],
  }),
  component: Shops,
});

function Shops() {
  return (
    <>
      <PageHeader
        title="Stores"
        lead="Walk in without an appointment. Assessment is free from a single item."
        crumbs={[{ label: "Stores" }]}
      />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        {stores.map((store) => (
          <div key={store.id} className="rounded-lg border border-border p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-lg font-bold">{store.name}</h2>
              <a
                href={`tel:${store.phone}`}
                className="text-lg font-bold text-primary hover:underline"
              >
                {store.phone}
              </a>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{store.intro}</p>
            <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">Address</dt>
                <dd>{store.address}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">Access</dt>
                <dd>{store.access}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">Hours</dt>
                <dd>{store.hours}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">Closed</dt>
                <dd>{store.closed}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {store.services.map((service) => (
                <span
                  key={service}
                  className="rounded-full bg-band px-3 py-1 text-xs text-muted-foreground"
                >
                  {service}
                </span>
              ))}
            </div>
            <Link
              to="/shops/$id"
              params={{ id: store.id }}
              className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
            >
              Store details
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
