import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { getHelpDoc, helpDocs } from "@/data/site";

export const Route = createFileRoute("/help/$doc")({
  loader: ({ params }) => {
    const doc = getHelpDoc(params.doc);
    if (!doc) throw notFound();
    return { doc };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Guide not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.doc.title} | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.doc.intro },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.doc.intro },
      ],
    };
  },
  component: HelpPage,
});

function HelpPage() {
  const { doc } = Route.useLoaderData();

  return (
    <>
      <PageHeader title={doc.title} lead={doc.intro} crumbs={[{ label: "Help" }]} />
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_240px]">
        <div className="space-y-8">
          {doc.sections.map((section: { heading: string; paragraphs: string[] }) => (
            <section key={section.heading}>
              <h2 className="text-base font-bold">{section.heading}</h2>
              <div className="mt-2 space-y-3 text-sm leading-7 text-muted-foreground">
                {section.paragraphs.map((paragraph: string) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <aside className="h-fit rounded-lg border border-border p-5">
          <p className="text-sm font-bold">Other guides</p>
          <ul className="mt-3 space-y-2">
            {helpDocs.map((other) => (
              <li key={other.slug}>
                <Link
                  to="/help/$doc"
                  params={{ doc: other.slug }}
                  className={`text-sm ${
                    other.slug === doc.slug
                      ? "font-semibold text-primary"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
