import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AdminHeading } from "@/components/admin-ui";
import { saveSettings, useAdminState } from "@/components/admin-data";
import { resetAdminState, type AdminSettings } from "@/lib/admin-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Store Settings | Kaitori Shouten Admin" },
      { name: "description", content: "Store details, support contacts and operational toggles." },
      { property: "og:title", content: "Store Settings | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Store details, support contacts and operational toggles.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const state = useAdminState();
  const [draft, setDraft] = useState<AdminSettings>(state.settings);

  function set<K extends keyof AdminSettings>(key: K, value: AdminSettings[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <>
      <AdminHeading title="Settings" lead="Storefront configuration for this demo console." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Store details</CardTitle>
            <CardDescription>Shown on receipts and customer emails.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="store-name">Store name</Label>
              <Input
                id="store-name"
                value={draft.storeName}
                onChange={(e) => set("storeName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="support-email">Support email</Label>
              <Input
                id="support-email"
                type="email"
                value={draft.supportEmail}
                onChange={(e) => set("supportEmail", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="support-phone">Support phone</Label>
              <Input
                id="support-phone"
                value={draft.supportPhone}
                onChange={(e) => set("supportPhone", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                value={draft.currency}
                onChange={(e) => set("currency", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Operations</CardTitle>
            <CardDescription>Toggles that affect the storefront behaviour.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Toggle
              label="Maintenance mode"
              hint="Pause new reservation requests"
              checked={draft.maintenance}
              onChange={(v) => set("maintenance", v)}
            />
            <Toggle
              label="Auto-approve reservations"
              hint="Skip manual review for new bookings"
              checked={draft.autoApproveReservations}
              onChange={(v) => set("autoApproveReservations", v)}
            />
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                onClick={() => {
                  saveSettings(draft);
                  toast.success("Settings saved");
                }}
              >
                Save settings
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  resetAdminState();
                  toast.success("Demo data reset");
                }}
              >
                Reset demo data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border p-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
