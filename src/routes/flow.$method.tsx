import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { flows, type FlowKey } from "@/data/site";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/flow/$method")({
  loader: ({ params }) => {
    const flow = flows[params.method as FlowKey];
    if (!flow) throw notFound();
    return { flow };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Guide not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.flow.title}: how it works | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.flow.lead },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.flow.lead },
      ],
    };
  },
  component: FlowPage,
});

function FlowPage() {
  const { flow } = Route.useLoaderData();

  return (
    <>
      <PageHeader
        title={flow.title}
        lead={flow.lead}
        crumbs={[{ label: flow.title }]}
      />

      <div className="mx-auto max-w-4xl px-4 py-12">
        <ol className="space-y-4">
          {flow.steps.map((step: { title: string; text: string }, i: number) => (
            <li key={step.title} className="flex gap-5 rounded-lg border border-border p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <h2 className="text-base font-bold">{step.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-lg bg-band p-6">
          <h2 className="text-base font-bold">Before you start</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {flow.checklist.map((item: string) => (
              <li key={item} className="flex gap-3">
                <span className="text-primary">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/reserve">Start a reservation</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/faq">Read the FAQ</Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-3">
          {(Object.values(flows) as { slug: string; title: string; lead: string }[]).map((other) => (
            <Link
              key={other.slug}
              to="/flow/$method"
              params={{ method: other.slug }}
              className={`rounded-lg border p-4 text-sm transition-colors ${
                other.slug === flow.slug
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary"
              }`}
            >
              <span className="font-bold">{other.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{other.lead}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
