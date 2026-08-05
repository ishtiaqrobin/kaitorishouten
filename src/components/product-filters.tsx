import { Search, X } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  conditionLabels,
  formatYen,
  type Condition,
  type Product,
} from "@/data/catalog";

export type ProductFilterState = {
  q: string;
  brands: string[];
  condition: Condition;
  range: [number, number];
};

export function buildFilterBounds(items: Product[]): [number, number] {
  if (items.length === 0) return [0, 0];
  const values = items.flatMap((p) => Object.values(p.prices));
  return [Math.min(...values), Math.max(...values)];
}

export function defaultFilters(items: Product[]): ProductFilterState {
  return { q: "", brands: [], condition: "sealed", range: buildFilterBounds(items) };
}

export function applyFilters(items: Product[], f: ProductFilterState) {
  const q = f.q.trim().toLowerCase();
  return items.filter((p) => {
    if (q && !`${p.name} ${p.brand} ${p.jan}`.toLowerCase().includes(q)) return false;
    if (f.brands.length > 0 && !f.brands.includes(p.brand)) return false;
    const price = p.prices[f.condition];
    return price >= f.range[0] && price <= f.range[1];
  });
}

type Props = {
  items: Product[];
  value: ProductFilterState;
  onChange: (next: ProductFilterState) => void;
  resultCount: number;
};

export function ProductFilters({ items, value, onChange, resultCount }: Props) {
  const bounds = useMemo(() => buildFilterBounds(items), [items]);
  const brands = useMemo(
    () => Array.from(new Set(items.map((p) => p.brand))).sort(),
    [items],
  );

  const dirty =
    value.q !== "" ||
    value.brands.length > 0 ||
    value.condition !== "sealed" ||
    value.range[0] !== bounds[0] ||
    value.range[1] !== bounds[1];

  const set = (patch: Partial<ProductFilterState>) => onChange({ ...value, ...patch });

  return (
    <section
      aria-label="Product filters"
      className="rounded-lg border border-border bg-card p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold">Filters</h2>
        <p className="text-xs text-muted-foreground">{resultCount} models match</p>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_1fr_1.4fr]">
        <div>
          <Label htmlFor="filter-q" className="text-xs text-muted-foreground">
            Search this category
          </Label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="filter-q"
              value={value.q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Model name, brand or JAN"
              className="pl-9"
            />
          </div>
        </div>

        <div>
          <span className="text-xs text-muted-foreground">Price condition</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(conditionLabels) as Condition[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => set({ condition: key })}
                className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                  key === value.condition
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary"
                }`}
              >
                {conditionLabels[key]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted-foreground">
            Price range · {formatYen(value.range[0])} – {formatYen(value.range[1])}
          </span>
          <Slider
            className="mt-4"
            min={bounds[0]}
            max={bounds[1]}
            step={1000}
            value={value.range}
            onValueChange={(v) => set({ range: [v[0], v[1]] as [number, number] })}
          />
        </div>
      </div>

      {brands.length > 1 && (
        <div className="mt-6">
          <span className="text-xs text-muted-foreground">Brand</span>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={value.brands.includes(brand)}
                  onCheckedChange={(checked) =>
                    set({
                      brands: checked
                        ? [...value.brands, brand]
                        : value.brands.filter((b) => b !== brand),
                    })
                  }
                />
                {brand}
              </label>
            ))}
          </div>
        </div>
      )}

      {dirty && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-4"
          onClick={() => onChange(defaultFilters(items))}
        >
          <X className="mr-1 h-4 w-4" /> Clear filters
        </Button>
      )}
    </section>
  );
}
