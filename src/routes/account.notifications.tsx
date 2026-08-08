import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, CreditCard, Megaphone, Package, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { accountNotifications } from "@/data/account";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/account/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications | Kaitori Shouten" },
      {
        name: "description",
        content: "Order updates, payout notices, campaigns and security alerts for your account.",
      },
      { property: "og:title", content: "Notifications | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Order updates, payout notices, campaigns and security alerts for your account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

const icons = {
  order: Package,
  payment: CreditCard,
  promo: Megaphone,
  system: ShieldCheck,
} as const;

function NotificationsPage() {
  const [items, setItems] = useState(accountNotifications);
  const unread = items.filter((n) => n.unread).length;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="h-4 w-4" /> Notifications
          {unread > 0 && <Badge>{unread} new</Badge>}
        </CardTitle>
        <Button
          variant="outline"
          size="sm"
          disabled={unread === 0}
          onClick={() => setItems((prev) => prev.map((n) => ({ ...n, unread: false })))}
        >
          Mark all as read
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => {
          const Icon = icons[item.type];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setItems((prev) =>
                  prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
                )
              }
              className={cn(
                "flex w-full gap-3 rounded-md border p-3 text-left transition-colors",
                item.unread ? "border-primary/40 bg-accent" : "border-border",
              )}
            >
              <span className="mt-0.5 text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{item.title}</span>
                  {item.unread && <span className="h-2 w-2 rounded-full bg-primary" />}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.body}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{item.date}</span>
              </span>
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}
