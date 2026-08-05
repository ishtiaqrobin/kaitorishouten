import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { news } from "@/data/site";

export const Route = createFileRoute("/news/")({
  head: () => ({
    meta: [
      { title: "News & campaigns | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Price changes, seasonal campaigns and opening hour notices from Kaitori Shouten.",
      },
      { property: "og:title", content: "News & campaigns | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Price changes, campaigns and opening hour notices.",
      },
    ],
  }),
  component: NewsIndex,
});

function NewsIndex() {
  return (
    <>
      <PageHeader
        title="News & campaigns"
        lead="Price updates, campaigns and store notices, newest first."
        crumbs={[{ label: "News" }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="space-y-4">
          {news.map((item) => (
            <Link
              key={item.id}
              to="/news/$id"
              params={{ id: item.id }}
              className="block rounded-lg border border-border p-5 transition-colors hover:border-primary"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>{item.date}</span>
                <span className="rounded-sm bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
                  {item.tag}
                </span>
              </div>
              <h2 className="mt-2 text-base font-bold">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
