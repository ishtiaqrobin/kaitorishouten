import { useEffect, useRef, useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, CreditCard, Megaphone, Package, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  markAllNotificationsRead,
  markNotificationRead,
  readNotifications,
  subscribeNotifications,
  unreadCount,
  type AppNotification,
} from "@/lib/notification-store";
import { cn } from "@/lib/utils";

const serverSnapshot: AppNotification[] = [];

export function useNotifications(): AppNotification[] {
  return useSyncExternalStore(
    subscribeNotifications,
    readNotifications,
    () => serverSnapshot,
  );
}

export const notificationIcons = {
  order: Package,
  payment: CreditCard,
  promo: Megaphone,
  system: ShieldCheck,
} as const;

/** Toasts every notification that arrives after mount, from any tab. */
function useLiveToasts(items: AppNotification[]) {
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(items.map((n) => n.id));
      return;
    }
    for (const item of [...items].reverse()) {
      if (seen.current.has(item.id)) continue;
      seen.current.add(item.id);
      toast(item.title, { description: item.body });
    }
  }, [items]);
}

export function NotificationBell() {
  const items = useNotifications();
  const unread = unreadCount(items);
  useLiveToasts(items);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-primary"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-sm font-semibold">Notifications</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={unread === 0}
            onClick={() => markAllNotificationsRead()}
          >
            Mark all read
          </Button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No notifications yet.
            </p>
          )}
          {items.slice(0, 8).map((item) => {
            const Icon = notificationIcons[item.type];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => markNotificationRead(item.id)}
                className={cn(
                  "flex w-full gap-2 border-b border-border px-3 py-2 text-left last:border-b-0 hover:bg-accent",
                  item.unread && "bg-accent/60",
                )}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.title}</span>
                  <span className="line-clamp-2 block text-xs text-muted-foreground">
                    {item.body}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {item.date}
                  </span>
                </span>
                {item.unread && <span className="mt-1 h-2 w-2 rounded-full bg-primary" />}
              </button>
            );
          })}
        </div>
        <div className="border-t border-border p-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link to="/account/notifications">View all notifications</Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
