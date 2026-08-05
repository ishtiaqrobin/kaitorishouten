import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  applyFilters,
  defaultFilters,
  ProductFilters,
  type ProductFilterState,
} from "@/components/product-filters";
import { PageHeader } from "@/components/page-header";
import { formatYen, getGroup, getSub, productsIn } from "@/data/catalog";
import { productImage } from "@/lib/images";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/category/$group/$sub")({
  loader: ({ params }) => {
    const group = getGroup(params.group);
    const sub = getSub(params.group, params.sub);
    if (!group || !sub) throw notFound();
    return { group, sub };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Category not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.sub.name} buyback prices | Kaitori Shouten`;
    return {
      meta: [
        { title },
        { name: "description", content: `${loaderData.sub.name}: ${loaderData.sub.note}. Current buyback prices by condition.` },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.sub.note },
      ],
    };
  },
  component: SubcategoryPage,
});

const PER_PAGE = 8;

function SubcategoryPage() {
  const { group, sub } = Route.useLoaderData();
  return (
    <SubcategoryContent
      key={`${group.slug}/${sub.slug}`}
      group={group}
      sub={sub}
    />
  );
}

function SubcategoryContent({
  group,
  sub,
}: {
  group: NonNullable<ReturnType<typeof getGroup>>;
  sub: NonNullable<ReturnType<typeof getSub>>;
}) {
  const base = useMemo(() => productsIn(group.slug, sub.slug), [group.slug, sub.slug]);
  const [sort, setSort] = useState("price-desc");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<ProductFilterState>(() => defaultFilters(base));

  const all = useMemo(() => {
    const list = applyFilters(base, filters);
    const c = filters.condition;
    if (sort === "price-desc") list.sort((a, b) => b.prices[c] - a.prices[c]);
    if (sort === "price-asc") list.sort((a, b) => a.prices[c] - b.prices[c]);
    if (sort === "newest") list.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [base, filters, sort]);

  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const safePage = Math.min(page, pages);
  const visible = all.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <>
      <PageHeader
        title={`${sub.name} buyback prices`}
        lead={sub.note}
        crumbs={[
          { label: group.name, to: `/category/${group.slug}` },
          { label: sub.name },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10">
        <ProductFilters
          items={base}
          value={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
          resultCount={all.length}
        />

        <div className="mb-6 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-band p-4">
          <p className="text-sm text-muted-foreground">
            {all.length} of {base.length} models · prices updated 5 August 2026
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort</span>
            <Select
              value={sort}
              onValueChange={(v) => {
                setSort(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-48 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price-desc">Highest price</SelectItem>
                <SelectItem value="price-asc">Lowest price</SelectItem>
                <SelectItem value="newest">Newest release</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>


        <div className="overflow-hidden rounded-lg border border-border">
          <div className="hidden bg-band px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid md:grid-cols-[80px_1fr_repeat(3,120px)_100px]">
            <span />
            <span>Model</span>
            <span className="text-right">Sealed</span>
            <span className="text-right">Used</span>
            <span className="text-right">Damaged</span>
            <span />
          </div>
          {visible.map((product) => (
            <div
              key={product.id}
              className="grid grid-cols-[64px_1fr] items-center gap-4 border-t border-border p-4 first:border-t-0 md:grid-cols-[80px_1fr_repeat(3,120px)_100px]"
            >
              <img
                src={productImage(product)}
                alt={product.name}
                loading="lazy"
                width={640}
                height={640}
                className="h-16 w-16 rounded-md object-cover"
              />
              <div>
                <Link
                  to="/product/$id"
                  params={{ id: product.id }}
                  className="text-sm font-semibold hover:text-primary"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {product.brand} · JAN {product.jan}
                </p>
                <div className="mt-2 flex gap-4 text-xs md:hidden">
                  <span className="font-bold text-price">
                    {formatYen(product.prices.sealed)}
                  </span>
                  <span className="text-muted-foreground">
                    used {formatYen(product.prices.used)}
                  </span>
                </div>
              </div>
              <span className="hidden text-right text-sm font-bold text-price md:block">
                {formatYen(product.prices.sealed)}
              </span>
              <span className="hidden text-right text-sm md:block">
                {formatYen(product.prices.used)}
              </span>
              <span className="hidden text-right text-sm text-muted-foreground md:block">
                {formatYen(product.prices.damaged)}
              </span>
              <div className="col-span-2 md:col-span-1 md:text-right">
                <Button asChild size="sm" variant="outline">
                  <Link to="/product/$id" params={{ id: product.id }}>
                    Details
                  </Link>
                </Button>
              </div>
            </div>
          ))}
          {visible.length === 0 && (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No models listed yet in this category.
            </p>
          )}
        </div>

        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`h-9 w-9 rounded-md border text-sm ${
                  n === safePage
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
