import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  applyFilters,
  defaultFilters,
  ProductFilters,
  type ProductFilterState,
} from "@/components/product-filters";
import { PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { categoryGroups, getGroup, productsIn, type Subcategory } from "@/data/catalog";
import { tileImages } from "@/lib/images";

export const Route = createFileRoute("/category/$group/")({
  loader: ({ params }) => {
    const group = getGroup(params.group);
    if (!group) throw notFound();
    return { group };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Category not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.group.name} buyback prices | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.group.tagline },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.group.tagline },
      ],
    };
  },
  component: CategoryGroupPage,
});

function CategoryGroupPage() {
  const { group } = Route.useLoaderData();
  return <CategoryGroupContent key={group.slug} group={group} />;
}

function CategoryGroupContent({ group }: { group: NonNullable<ReturnType<typeof getGroup>> }) {
  const base = useMemo(() => productsIn(group.slug), [group.slug]);
  const [filters, setFilters] = useState<ProductFilterState>(() => defaultFilters(base));

  const items = useMemo(() => applyFilters(base, filters), [base, filters]);


  return (
    <>
      <PageHeader
        title={group.name}
        lead={group.tagline}
        crumbs={[{ label: group.name }]}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[240px_1fr]">
        <aside>
          <p className="mb-3 text-sm font-bold">All categories</p>
          <nav className="space-y-4">
            {categoryGroups.map((g) => (
              <div key={g.slug}>
                <Link
                  to="/category/$group"
                  params={{ group: g.slug }}
                  className={`block text-sm font-semibold ${
                    g.slug === group.slug ? "text-primary" : "hover:text-primary"
                  }`}
                >
                  {g.name}
                </Link>
                <ul className="mt-2 space-y-1 border-l border-border pl-3">
                  {g.subcategories.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        to="/category/$group/$sub"
                        params={{ group: g.slug, sub: sub.slug }}
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {group.subcategories.map((sub: Subcategory) => (
              <Link
                key={sub.slug}
                to="/category/$group/$sub"
                params={{ group: group.slug, sub: sub.slug }}
                className="group overflow-hidden rounded-lg border border-border transition-colors hover:border-primary"
              >
                <img
                  src={tileImages[sub.slug]}
                  alt={sub.name}
                  loading="lazy"
                  width={640}
                  height={640}
                  className="h-32 w-full object-cover"
                />
                <div className="p-4">
                  <p className="text-sm font-bold group-hover:text-primary">{sub.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{sub.note}</p>
                </div>
              </Link>
            ))}
          </div>

          <h2 className="mb-6 mt-12 text-lg font-bold">
            All {group.name.toLowerCase()} prices ({items.length})
          </h2>
          <div className="mb-6">
            <ProductFilters
              items={base}
              value={filters}
              onChange={setFilters}
              resultCount={items.length}
            />
          </div>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {items.length === 0 && (
            <p className="rounded-lg border border-border p-8 text-center text-sm text-muted-foreground">
              No models match these filters.
            </p>
          )}

        </div>
      </div>
    </>
  );
}
