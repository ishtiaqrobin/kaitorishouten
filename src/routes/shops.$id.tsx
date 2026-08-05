import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { getStore } from "@/data/site";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/shops/$id")({
  loader: ({ params }) => {
    const store = getStore(params.id);
    if (!store) throw notFound();
    return { store };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Store not found" }, { name: "robots", content: "noindex" }] };
    }
    const { store } = loaderData;
    const title = `${store.name} | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: `${store.intro} ${store.access}` },
        { property: "og:title", content: title },
        { property: "og:description", content: store.intro },
      ],
    };
  },
  component: StoreDetail,
});

function StoreDetail() {
  const { store } = Route.useLoaderData();

  return (
    <>
      <PageHeader
        title={store.name}
        lead={store.intro}
        crumbs={[{ label: "Stores", to: "/shops" }, { label: store.name }]}
      />
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_320px]">
        <div>
          <dl className="overflow-hidden rounded-lg border border-border text-sm">
            {[
              ["Address", store.address],
              ["Access", store.access],
              ["Opening hours", store.hours],
              ["Closed", store.closed],
              ["Phone", store.phone],
              ["Area", store.area],
            ].map(([label, value]) => (
              <div key={label} className="flex border-b border-border last:border-0">
                <dt className="w-36 shrink-0 bg-band px-4 py-3 text-muted-foreground">
                  {label}
                </dt>
                <dd className="px-4 py-3">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-base font-bold">Services at this counter</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {store.services.map((service: string) => (
              <li
                key={service}
                className="rounded-md border border-border px-4 py-3 text-sm"
              >
                {service}
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit rounded-lg border border-border bg-band p-6">
          <p className="text-sm font-bold">Prefer to call ahead?</p>
          <a
            href={`tel:${store.phone}`}
            className="mt-2 block text-2xl font-black text-primary"
          >
            {store.phone}
          </a>
          <p className="mt-2 text-xs text-muted-foreground">
            Lines open during store hours. Bulk intake is easier if you tell us in advance.
          </p>
          <Button asChild className="mt-5 w-full">
            <Link to="/reserve">Start a reservation</Link>
          </Button>
          <Button asChild variant="outline" className="mt-3 w-full">
            <Link to="/flow/$method" params={{ method: "store" }}>
              How store buyback works
            </Link>
          </Button>
        </aside>
      </div>
    </>
  );
}
