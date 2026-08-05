import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { getNews } from "@/data/site";

export const Route = createFileRoute("/news/$id")({
  loader: ({ params }) => {
    const item = getNews(params.id);
    if (!item) throw notFound();
    return { item };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Article not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.item.title} | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.item.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.item.summary },
        { property: "og:type", content: "article" },
      ],
    };
  },
  component: NewsDetail,
});

function NewsDetail() {
  const { item } = Route.useLoaderData();

  return (
    <>
      <PageHeader
        title={item.title}
        crumbs={[{ label: "News", to: "/news" }, { label: item.tag }]}
      />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{item.date}</span>
          <span className="rounded-sm bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
            {item.tag}
          </span>
        </div>
        <div className="mt-6 space-y-4 text-sm leading-7">
          {item.body.map((paragraph: string) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <Link
          to="/news"
          className="mt-10 inline-block text-sm font-semibold text-primary hover:underline"
        >
          Back to all news
        </Link>
      </article>
    </>
  );
}
