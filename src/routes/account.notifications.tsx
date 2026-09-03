import { createFileRoute } from "@tanstack/react-router";
import { Bell, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  NotificationBell as _unused,
  notificationIcons,
  useNotifications,
} from "@/components/notification-center";
import {
  clearNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  pushNotification,
  removeNotification,
  resetNotifications,
  unreadCount,
} from "@/lib/notification-store";
import { cn } from "@/lib/utils";

void _unused;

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

function NotificationsPage() {
  const items = useNotifications();
  const unread = unreadCount(items);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="h-4 w-4" /> Notifications
          {unread > 0 && <Badge>{unread} new</Badge>}
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              pushNotification({
                type: "system",
                title: "Test notification",
                body: "This live notification was delivered instantly to every open tab.",
              })
            }
          >
            Send test
          </Button>
          <Button variant="outline" size="sm" disabled={unread === 0} onClick={() => markAllNotificationsRead()}>
            Mark all as read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (items.length ? clearNotifications() : resetNotifications())}
          >
            {items.length ? "Clear all" : "Restore samples"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            You're all caught up — no notifications.
          </p>
        )}
        {items.map((item) => {
          const Icon = notificationIcons[item.type];
          return (
            <div
              key={item.id}
              className={cn(
                "flex gap-3 rounded-md border p-3 transition-colors",
                item.unread ? "border-primary/40 bg-accent" : "border-border",
              )}
            >
              <button
                type="button"
                onClick={() => markNotificationRead(item.id)}
                className="flex min-w-0 flex-1 gap-3 text-left"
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
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete notification"
                onClick={() => removeNotification(item.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
