import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatYen, searchProducts } from "@/data/catalog";

export function PriceSearch({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const results = useMemo(() => searchProducts(term).slice(0, 6), [term]);

  return (
    <div className={`relative w-full ${compact ? "" : "mx-auto max-w-2xl"}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const first = results[0];
          if (first) navigate({ to: "/product/$id", params: { id: first.id } });
        }}
        className={`flex items-center gap-2 ${
          compact
            ? "rounded-lg bg-muted py-1.5 pl-4 pr-1.5"
            : "rounded-full border border-border bg-card py-2 pl-6 pr-2 shadow-sm focus-within:border-primary"
        }`}
      >
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search buyback prices (model name or JAN code)"
          aria-label="Search buyback prices"
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Search"
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary/90 ${
            compact ? "rounded-md" : "rounded-full"
          }`}
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {term.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              No match. Try a model name such as "iPhone 16" or a JAN code.
            </p>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                onClick={() => {
                  setTerm("");
                  navigate({ to: "/product/$id", params: { id: product.id } });
                }}
                className="flex w-full items-center justify-between gap-4 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-band"
              >
                <span className="text-sm">{product.name}</span>
                <span className="shrink-0 text-sm font-bold text-price">
                  {formatYen(product.prices.sealed)}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
