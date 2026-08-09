import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminHeading } from "@/components/admin-ui";
import { saveProduct, useAdminState } from "@/components/admin-data";
import { adminId, emptyProduct, type AdminProduct, type AdminStatus } from "@/lib/admin-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/products/$id")({
  head: () => ({
    meta: [
      { title: "Product Editor | Kaitori Shouten Admin" },
      {
        name: "description",
        content: "Edit product details, buyback pricing and variants for the Kaitori catalogue.",
      },
      { property: "og:title", content: "Product Editor | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Edit product details, buyback pricing and variants.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductEditor,
});

function ProductEditor() {
  const { id } = useParams({ from: "/admin/products/$id" });
  const state = useAdminState();
  const navigate = useNavigate();
  const existing = state.products.find((p) => p.id === id);
  const [draft, setDraft] = useState<AdminProduct>(() => existing ?? emptyProduct());

  const groups = state.categories.filter((c) => !c.parent);
  const subs = state.categories.filter((c) => c.parent === draft.group);

  function set<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setPrice(key: "sealed" | "used" | "damaged", value: number) {
    setDraft((prev) => ({ ...prev, prices: { ...prev.prices, [key]: value } }));
  }

  function addVariant() {
    setDraft((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: adminId("var"),
          sku: "",
          label: "New variant",
          capacity: "",
          carrier: "",
          priceAdjust: 0,
          status: "draft" as AdminStatus,
        },
      ],
    }));
  }

  function updateVariant(variantId: string, patch: Partial<AdminProduct["variants"][number]>) {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => (v.id === variantId ? { ...v, ...patch } : v)),
    }));
  }

  function removeVariant(variantId: string) {
    setDraft((prev) => ({ ...prev, variants: prev.variants.filter((v) => v.id !== variantId) }));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    saveProduct(draft);
    toast.success(existing ? "Product updated" : "Product created");
    void navigate({ to: "/admin/products" });
  }

  return (
    <form onSubmit={onSubmit}>
      <AdminHeading
        title={existing ? "Edit product" : "New product"}
        lead={existing ? draft.name : "Add a new item to the buyback catalogue."}
        action={
          <div className="flex gap-2">
            <Button asChild variant="outline" type="button">
              <Link to="/admin/products">
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </Link>
            </Button>
            <Button type="submit">Save product</Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
              <CardDescription>Basic catalogue information.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name" id="name" className="sm:col-span-2">
                <Input
                  id="name"
                  value={draft.name}
                  onChange={(e) => set("name", e.target.value)}
                  required
                />
              </Field>
              <Field label="Brand" id="brand">
                <Input id="brand" value={draft.brand} onChange={(e) => set("brand", e.target.value)} />
              </Field>
              <Field label="JAN code" id="jan">
                <Input id="jan" value={draft.jan} onChange={(e) => set("jan", e.target.value)} />
              </Field>
              <Field label="Category group" id="group">
                <Select
                  value={draft.group}
                  onValueChange={(value) => {
                    const firstSub = state.categories.find((c) => c.parent === value);
                    setDraft((prev) => ({ ...prev, group: value, sub: firstSub?.slug ?? "" }));
                  }}
                >
                  <SelectTrigger id="group">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((g) => (
                      <SelectItem key={g.id} value={g.slug}>
                        {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Subcategory" id="sub">
                <Select value={draft.sub} onValueChange={(value) => set("sub", value)}>
                  <SelectTrigger id="sub">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {subs.map((s) => (
                      <SelectItem key={s.id} value={s.slug}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Release date" id="released">
                <Input
                  id="released"
                  type="date"
                  value={draft.releasedAt}
                  onChange={(e) => set("releasedAt", e.target.value)}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Buyback pricing</CardTitle>
              <CardDescription>Base offer per condition, in yen.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {(["sealed", "used", "damaged"] as const).map((key) => (
                <Field key={key} label={key} id={`price-${key}`}>
                  <Input
                    id={`price-${key}`}
                    type="number"
                    min={0}
                    value={draft.prices[key]}
                    onChange={(e) => setPrice(key, Number(e.target.value))}
                  />
                </Field>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Variants</CardTitle>
                <CardDescription>Capacity, carrier and SKU combinations.</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                <Plus className="mr-1 h-4 w-4" /> Add variant
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {draft.variants.length === 0 && (
                <p className="text-sm text-muted-foreground">No variants yet.</p>
              )}
              {draft.variants.map((variant, index) => (
                <div key={variant.id} className="space-y-3">
                  {index > 0 && <Separator />}
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Label" id={`label-${variant.id}`}>
                      <Input
                        id={`label-${variant.id}`}
                        value={variant.label}
                        onChange={(e) => updateVariant(variant.id, { label: e.target.value })}
                      />
                    </Field>
                    <Field label="SKU" id={`sku-${variant.id}`}>
                      <Input
                        id={`sku-${variant.id}`}
                        value={variant.sku}
                        onChange={(e) => updateVariant(variant.id, { sku: e.target.value })}
                      />
                    </Field>
                    <Field label="Capacity" id={`cap-${variant.id}`}>
                      <Input
                        id={`cap-${variant.id}`}
                        value={variant.capacity}
                        onChange={(e) => updateVariant(variant.id, { capacity: e.target.value })}
                      />
                    </Field>
                    <Field label="Carrier" id={`car-${variant.id}`}>
                      <Input
                        id={`car-${variant.id}`}
                        value={variant.carrier}
                        onChange={(e) => updateVariant(variant.id, { carrier: e.target.value })}
                      />
                    </Field>
                    <Field label="Price adjustment (¥)" id={`adj-${variant.id}`}>
                      <Input
                        id={`adj-${variant.id}`}
                        type="number"
                        value={variant.priceAdjust}
                        onChange={(e) =>
                          updateVariant(variant.id, { priceAdjust: Number(e.target.value) })
                        }
                      />
                    </Field>
                    <Field label="Status" id={`vstatus-${variant.id}`}>
                      <Select
                        value={variant.status}
                        onValueChange={(value) =>
                          updateVariant(variant.id, { status: value as AdminStatus })
                        }
                      >
                        <SelectTrigger id={`vstatus-${variant.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => removeVariant(variant.id)}
                  >
                    <Trash2 className="mr-1 h-4 w-4" /> Remove variant
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Publishing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Status" id="status">
              <Select
                value={draft.status}
                onValueChange={(value) => set("status", value as AdminStatus)}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <div className="flex items-center justify-between rounded-md border border-border p-3">
              <div>
                <p className="text-sm font-medium">Featured</p>
                <p className="text-xs text-muted-foreground">Show in popular lists</p>
              </div>
              <Switch
                checked={draft.featured}
                onCheckedChange={(checked) => set("featured", checked)}
              />
            </div>
            <Button type="submit" className="w-full">
              Save product
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function Field({
  label,
  id,
  className,
  children,
}: {
  label: string;
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label htmlFor={id} className="capitalize">
        {label}
      </Label>
      {children}
    </div>
  );
}
