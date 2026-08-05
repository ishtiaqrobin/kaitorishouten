import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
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

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border bg-band">
          <img
            src={productImage(product)}
            alt={product.name}
            width={640}
            height={640}
            className="h-full w-full object-cover"
          />
        </div>

        <div>
          <p className="text-sm text-muted-foreground">{product.brand}</p>
          <h2 className="mt-1 text-2xl font-bold">{product.name}</h2>

          <div className="mt-6 rounded-xl border border-border p-5">
            <p className="text-sm text-muted-foreground">Buyback price</p>
            <p className="mt-1 text-4xl font-black text-price">
              {formatYen(product.prices[condition])}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">{conditionNotes[condition]}</p>

            <div className="mt-5 space-y-2">
              {(Object.keys(conditionLabels) as Condition[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setCondition(key)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    key === condition
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary"
                  }`}
                >
                  <span className="font-medium">{conditionLabels[key]}</span>
                  <span className="font-bold">{formatYen(product.prices[key])}</span>
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button
                className="flex-1"
                onClick={() => {
                  add(product.id, condition);
                  toast.success(`${product.name} added to your reservation`);
                }}
              >
                Add to reservation
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/reserve">View reservation</Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Quoted prices are held for seven days from reservation. Final price is confirmed
              after assessment.
            </p>
          </div>

          <div className="mt-8">
            <h3 className="text-base font-bold">Specifications</h3>
            <dl className="mt-3 overflow-hidden rounded-lg border border-border text-sm">
              {product.specs.map((spec: { label: string; value: string }) => (
                <div key={spec.label} className="flex border-b border-border last:border-0">
                  <dt className="w-40 shrink-0 bg-band px-4 py-3 text-muted-foreground">
                    {spec.label}
                  </dt>
                  <dd className="px-4 py-3">{spec.value}</dd>
                </div>
              ))}
              <div className="flex border-t border-border">
                <dt className="w-40 shrink-0 bg-band px-4 py-3 text-muted-foreground">JAN</dt>
                <dd className="px-4 py-3">{product.jan}</dd>
              </div>
              <div className="flex border-t border-border">
                <dt className="w-40 shrink-0 bg-band px-4 py-3 text-muted-foreground">
                  Released
                </dt>
                <dd className="px-4 py-3">{product.releasedAt}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-border py-12">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="mb-6 text-lg font-bold">Other {sub?.name.toLowerCase()} models</h2>
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
