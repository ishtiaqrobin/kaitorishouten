import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  conditionLabels,
  formatYen,
  getGroup,
  getProduct,
  getSub,
  productsIn,
  type Condition,
} from "@/data/catalog";
import { productImage } from "@/lib/images";
import { useReservation } from "@/components/reservation-context";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    }
    const { product } = loaderData;
    const title = `${product.name} buyback price ${formatYen(product.prices.sealed)} | Kaitori Shouten`;
    const description = `Current buyback prices for the ${product.name}: ${formatYen(product.prices.sealed)} sealed, ${formatYen(product.prices.used)} used. Free assessment in store or by post.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProductPage,
});

const conditionNotes: Record<Condition, string> = {
  sealed: "Factory sealed, shrink wrap intact, never activated.",
  used: "Powers on normally, screen free of cracks, battery health 80% or above.",
  damaged: "Cracked, water damaged, locked or not powering on. Still worth sending.",
};

const conditionGrades: Record<Condition, string> = {
  sealed: "S",
  used: "A",
  damaged: "J",
};

const conditionOrder: Condition[] = ["sealed", "used", "damaged"];

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [condition, setCondition] = useState<Condition>("sealed");
  const { add } = useReservation();

  const group = getGroup(product.group);
  const sub = getSub(product.group, product.sub);
  const related = productsIn(product.group, product.sub)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <PageHeader
        title={product.name}
        crumbs={[
          { label: group?.name ?? "Category", to: `/category/${product.group}` },
          { label: sub?.name ?? "", to: `/category/${product.group}/${product.sub}` },
          { label: product.name },
        ]}
      />

      <div className="bg-band/50 px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Product visual */}
            <div className="flex flex-col border-b border-border p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-band">
                <img
                  src={productImage(product)}
                  alt={product.name}
                  width={800}
                  height={800}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                  Hot buyback
                </span>
              </div>
              <div className="mt-6 rounded-xl border border-border bg-band/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Currently offered
                </p>
                <p className="mt-1 text-3xl font-black text-price">
                  {formatYen(product.prices[condition])}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {conditionLabels[condition]} · {conditionNotes[condition]}
                </p>
              </div>
            </div>

            {/* Purchase info */}
            <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div className="mb-8">
                <p className="text-sm font-medium text-muted-foreground">{product.brand}</p>
                <h2 className="mt-1 text-3xl font-bold">{product.name}</h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span>JAN {product.jan}</span>
                  <span className="h-3 w-px bg-border" aria-hidden />
                  <span>Released {product.releasedAt}</span>
                  <span className="h-3 w-px bg-border" aria-hidden />
                  <span>{sub?.name}</span>
                </div>
              </div>

              {/* Condition tiers */}
              <div className="mb-8 space-y-3">
                {conditionOrder.map((key) => {
                  const selected = key === condition;
                  return (
                    <button
                      key={key}
                      onClick={() => setCondition(key)}
                      className={`flex w-full items-center justify-between rounded-xl border-2 p-4 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-band text-muted-foreground"
                          }`}
                        >
                          {conditionGrades[key]}
                        </span>
                        <span>
                          <span
                            className={`block font-bold ${selected ? "text-lg" : ""}`}
                          >
                            {conditionLabels[key]}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {conditionNotes[key]}
                          </span>
                        </span>
                      </div>
                      <span className="text-right">
                        <span
                          className={`block font-black ${
                            selected ? "text-2xl text-price" : "text-xl"
                          }`}
                        >
                          {formatYen(product.prices[key])}
                        </span>
                        {key === "sealed" && (
                          <span className="block text-[10px] font-bold uppercase tracking-tight text-price/70">
                            Highest price
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="flex-1 rounded-2xl py-6 text-base font-bold shadow-lg"
                  onClick={() => {
                    add(product.id, condition);
                    toast.success(`${product.name} added to your reservation`);
                  }}
                >
                  Add to reservation
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="flex-1 rounded-2xl py-6 text-base font-bold"
                >
                  <Link to="/reserve">View reservation</Link>
                </Button>
              </div>
              <p className="mt-4 text-center text-[11px] text-muted-foreground">
                Quoted prices are held for seven days from reservation. Final price is
                confirmed after assessment.
              </p>
            </div>
          </div>

          {/* Bottom details */}
          <div className="grid grid-cols-1 border-t border-border bg-band/50 md:grid-cols-2">
            <div className="p-6 sm:p-8 md:border-r md:border-border">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-widest">
                Specifications
              </h3>
              <dl className="space-y-1">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 border-b border-border py-2"
                  >
                    <dt className="text-xs font-medium text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="text-right text-xs font-bold">{spec.value}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 border-b border-border py-2">
                  <dt className="text-xs font-medium text-muted-foreground">JAN</dt>
                  <dd className="text-right text-xs font-bold">{product.jan}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-xs font-medium text-muted-foreground">Released</dt>
                  <dd className="text-right text-xs font-bold">{product.releasedAt}</dd>
                </div>
              </dl>
            </div>
            <div className="p-6 sm:p-8">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-widest">
                Related models
              </h3>
              {related.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to="/product/$id"
                      params={{ id: item.id }}
                      className="rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md"
                    >
                      <p className="line-clamp-1 text-[11px] font-bold text-muted-foreground">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm font-black text-price">
                        {formatYen(item.prices.sealed)}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No related models in this category yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
