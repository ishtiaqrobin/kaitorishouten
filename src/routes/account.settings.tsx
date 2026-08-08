import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/components/auth-context";

export const Route = createFileRoute("/account/settings")({
  head: () => ({
    meta: [
      { title: "Account Settings | Kaitori Shouten" },
      {
        name: "description",
        content: "Manage communication preferences, payout defaults and account security.",
      },
      { property: "og:title", content: "Account Settings | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Manage communication preferences, payout defaults and account security.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { signOut } = useAuth();
  const [prefs, setPrefs] = useState({ email: true, sms: false, campaigns: true });

  const toggles = [
    { key: "email" as const, label: "Order & payout emails", hint: "Assessment results and payment confirmations." },
    { key: "sms" as const, label: "SMS alerts", hint: "Kit delivery and pickup reminders." },
    { key: "campaigns" as const, label: "Campaign offers", hint: "Seasonal bonus rate announcements." },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification preferences</CardTitle>
          <CardDescription>Choose how we keep you updated about your buybacks.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {toggles.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor={item.key}>{item.label}</Label>
                <p className="text-xs text-muted-foreground">{item.hint}</p>
              </div>
              <Switch
                id={item.key}
                checked={prefs[item.key]}
                onCheckedChange={(checked) => setPrefs((p) => ({ ...p, [item.key]: checked }))}
              />
            </div>
          ))}
          <Separator />
          <Button onClick={() => toast.success("Preferences saved")}>Save preferences</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Security</CardTitle>
          <CardDescription>This is a demo account, so password changes are simulated.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.info("A reset link would be emailed to you.")}>
            Send password reset
          </Button>
          <Button variant="destructive" onClick={signOut}>
            Sign out everywhere
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
