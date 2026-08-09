import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminHeading } from "@/components/admin-ui";
import { deleteCategory, saveCategory, useAdminState } from "@/components/admin-data";
import { emptyCategory, type AdminCategory, type AdminStatus } from "@/lib/admin-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/categories")({
  head: () => ({
    meta: [
      { title: "Manage Categories | Kaitori Shouten Admin" },
      {
        name: "description",
        content: "Create and organise buyback category groups and subcategories.",
      },
      { property: "og:title", content: "Manage Categories | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Create and organise buyback category groups and subcategories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminCategories,
});

function AdminCategories() {
  const state = useAdminState();
  const [draft, setDraft] = useState<AdminCategory | null>(null);
  const groups = state.categories.filter((c) => !c.parent);

  function set<K extends keyof AdminCategory>(key: K, value: AdminCategory[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function submit() {
    if (!draft) return;
    if (!draft.name.trim() || !draft.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    saveCategory(draft);
    toast.success("Category saved");
    setDraft(null);
  }

  return (
    <>
      <AdminHeading
        title="Categories"
        lead="Groups and subcategories used across the storefront."
        action={
          <Button onClick={() => setDraft(emptyCategory())}>
            <Plus className="mr-1 h-4 w-4" /> New category
          </Button>
        }
      />

      <Card>
        <CardContent className="overflow-x-auto pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Parent</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.categories.map((c) => {
                const count = c.parent
                  ? state.products.filter((p) => p.sub === c.slug).length
                  : state.products.filter((p) => p.group === c.slug).length;
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <span className={c.parent ? "pl-4 text-sm" : "font-medium"}>{c.name}</span>
                      {c.note && <p className="pl-4 text-xs text-muted-foreground">{c.note}</p>}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{c.slug}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {c.parent ?? "—"}
                    </TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "active" ? "secondary" : "outline"}>
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit category"
                          onClick={() => setDraft(c)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Delete category"
                          onClick={() => {
                            deleteCategory(c.id);
                            toast.success("Category deleted");
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{draft?.name ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>Subcategories appear under their parent group.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cat-name">Name</Label>
                <Input
                  id="cat-name"
                  value={draft.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  value={draft.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="iphone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-parent">Parent group</Label>
                <Select
                  value={draft.parent ?? "none"}
                  onValueChange={(value) => set("parent", value === "none" ? null : value)}
                >
                  <SelectTrigger id="cat-parent">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Top-level group</SelectItem>
                    {groups.map((g) => (
                      <SelectItem key={g.id} value={g.slug}>
                        {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-note">Note</Label>
                <Input id="cat-note" value={draft.note} onChange={(e) => set("note", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-status">Status</Label>
                <Select
                  value={draft.status}
                  onValueChange={(value) => set("status", value as AdminStatus)}
                >
                  <SelectTrigger id="cat-status">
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
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={submit}>Save category</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
