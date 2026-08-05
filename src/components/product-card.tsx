import { Link } from "@tanstack/react-router";
import type { Product } from "@/data/catalog";
import { formatYen } from "@/data/catalog";
import { productImage } from "@/lib/images";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="aspect-4/3 overflow-hidden bg-band">
        <img
          src={productImage(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-muted-foreground">{product.brand}</p>
        <p className="mt-1 line-clamp-2 text-sm font-semibold group-hover:text-primary">
          {product.name}
        </p>
        <div className="mt-auto pt-3">
          <p className="text-xs text-muted-foreground">Up to</p>
          <p className="text-xl font-bold text-price">{formatYen(product.prices.sealed)}</p>
        </div>
      </div>
    </Link>
  );
}
