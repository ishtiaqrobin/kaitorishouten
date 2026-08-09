import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminHeading } from "@/components/admin-ui";
import { deleteBanner, saveBanner, useAdminState } from "@/components/admin-data";
import {
  emptyBanner,
  placementLabels,
  type AdminBanner,
  type AdminStatus,
  type BannerPlacement,
} from "@/lib/admin-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/banners")({
  head: () => ({
    meta: [
      { title: "Manage Banners | Kaitori Shouten Admin" },
      {
        name: "description",
        content: "Schedule and edit homepage and campaign banners for the buyback store.",
      },
      { property: "og:title", content: "Manage Banners | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Schedule and edit homepage and campaign banners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminBanners,
});

function AdminBanners() {
  const state = useAdminState();
  const [draft, setDraft] = useState<AdminBanner | null>(null);

  function set<K extends keyof AdminBanner>(key: K, value: AdminBanner[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function submit() {
    if (!draft) return;
    if (!draft.title.trim()) {
      toast.error("Banner title is required");
      return;
    }
    saveBanner(draft);
    toast.success("Banner saved");
    setDraft(null);
  }

  const sorted = [...state.banners].sort((a, b) => a.order - b.order);

  return (
    <>
      <AdminHeading
        title="Banners"
        lead="Promotional slots across the storefront."
        action={
          <Button onClick={() => setDraft(emptyBanner())}>
            <Plus className="mr-1 h-4 w-4" /> New banner
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((banner) => (
          <Card key={banner.id} className="overflow-hidden">
            <div className="h-2 w-full" style={{ background: banner.tint }} />
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">{banner.title}</CardTitle>
                <CardDescription>{banner.subtitle}</CardDescription>
              </div>
              <Badge variant={banner.status === "active" ? "secondary" : "outline"}>
                {banner.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Placement</dt>
                  <dd>{placementLabels[banner.placement]}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Order</dt>
                  <dd>{banner.order}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Call to action</dt>
                  <dd className="truncate">
                    {banner.ctaLabel} → <span className="font-mono text-xs">{banner.ctaHref}</span>
                  </dd>
                </div>
              </dl>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setDraft(banner)}>
                  <Pencil className="mr-1 h-4 w-4" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    deleteBanner(banner.id);
                    toast.success("Banner deleted");
                  }}
                >
                  <Trash2 className="mr-1 h-4 w-4" /> Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{draft?.title ? "Edit banner" : "New banner"}</DialogTitle>
            <DialogDescription>Banners marked active are shown on the storefront.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ban-title">Title</Label>
                <Input id="ban-title" value={draft.title} onChange={(e) => set("title", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ban-sub">Subtitle</Label>
                <Textarea
                  id="ban-sub"
                  rows={2}
                  value={draft.subtitle}
                  onChange={(e) => set("subtitle", e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ban-cta">CTA label</Label>
                  <Input
                    id="ban-cta"
                    value={draft.ctaLabel}
                    onChange={(e) => set("ctaLabel", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ban-href">CTA link</Label>
                  <Input
                    id="ban-href"
                    value={draft.ctaHref}
                    onChange={(e) => set("ctaHref", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ban-place">Placement</Label>
                  <Select
                    value={draft.placement}
                    onValueChange={(value) => set("placement", value as BannerPlacement)}
                  >
                    <SelectTrigger id="ban-place">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(placementLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ban-order">Sort order</Label>
                  <Input
                    id="ban-order"
                    type="number"
                    value={draft.order}
                    onChange={(e) => set("order", Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ban-tint">Accent colour</Label>
                  <Input id="ban-tint" value={draft.tint} onChange={(e) => set("tint", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ban-status">Status</Label>
                  <Select
                    value={draft.status}
                    onValueChange={(value) => set("status", value as AdminStatus)}
                  >
                    <SelectTrigger id="ban-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={submit}>Save banner</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
