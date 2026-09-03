import { accountNotifications, type AccountNotification } from "@/data/account";

export type AppNotification = AccountNotification;

const KEY = "kaitori-notifications";
const EVENT = "kaitori-notifications-change";
const CHANNEL = "kaitori-notifications";

let cache: AppNotification[] | null = null;
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!channel) channel = new BroadcastChannel(CHANNEL);
  return channel;
}

function seed(): AppNotification[] {
  return accountNotifications.map((n) => ({ ...n }));
}

export function readNotifications(): AppNotification[] {
  if (cache) return cache;
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as AppNotification[]) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}

function write(next: AppNotification[], broadcast = true) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
    if (broadcast) getChannel()?.postMessage({ type: "sync" });
  } catch {
    /* ignore */
  }
}

export function subscribeNotifications(cb: () => void) {
  const handler = () => {
    cache = null;
    cb();
  };
  const localHandler = () => cb();
  window.addEventListener(EVENT, localHandler);
  window.addEventListener("storage", handler);
  const ch = getChannel();
  ch?.addEventListener("message", handler);
  return () => {
    window.removeEventListener(EVENT, localHandler);
    window.removeEventListener("storage", handler);
    ch?.removeEventListener("message", handler);
  };
}

export type NewNotification = {
  type: AppNotification["type"];
  title: string;
  body: string;
};

/** Push a notification into the live feed (delivered to every open tab). */
export function pushNotification(input: NewNotification): AppNotification {
  const item: AppNotification = {
    id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString().slice(0, 10),
    type: input.type,
    title: input.title,
    body: input.body,
    unread: true,
  };
  write([item, ...readNotifications()]);
  return item;
}

export function markNotificationRead(id: string) {
  write(readNotifications().map((n) => (n.id === id ? { ...n, unread: false } : n)));
}

export function markAllNotificationsRead() {
  write(readNotifications().map((n) => ({ ...n, unread: false })));
}

export function removeNotification(id: string) {
  write(readNotifications().filter((n) => n.id !== id));
}

export function clearNotifications() {
  write([]);
}

export function resetNotifications() {
  write(seed());
}

export function unreadCount(items: AppNotification[]) {
  return items.filter((n) => n.unread).length;
}
