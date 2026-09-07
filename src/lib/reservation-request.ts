import { pushNotification } from "@/lib/notification-store";
import {
  fetchReservationFromCloud,
  upsertReservationInCloud,
} from "@/lib/reservation-cloud";
import type { Condition } from "@/data/catalog";

export type ReservationRequestItem = {
  productId: string;
  name: string;
  condition: Condition;
  quantity: number;
  lineTotal: number;
};

export type ReservationStatus = "pending" | "edited" | "cancelled";

export type ReservationRequest = {
  reference: string;
  status?: ReservationStatus;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  method: "mail" | "store" | "corporate";
  preferredDate: string | null;
  timeSlot: string;
  notes: string;
  items: ReservationRequestItem[];
  total: number;
};

const KEY = "kaitori-reservation-request";

export function makeReference() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()
      : Math.random().toString(36).slice(2, 8).toUpperCase();
  return `KS-${stamp}-${rand}`;
}

const STORE_KEY = "kaitori-reservation-store";

function readStore(): Record<string, ReservationRequest> {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReservationRequest>) : {};
  } catch {
    return {};
  }
}

const STORE_EVENT = "kaitori-reservation-store-change";

function writeStore(store: Record<string, ReservationRequest>) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    /* ignore */
  }
}

/** Notified whenever any reservation changes locally or arrives from the cloud. */
export function subscribeReservationStore(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STORE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(STORE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function saveReservationRequest(request: ReservationRequest) {
  const record: ReservationRequest = { status: "pending", ...request };
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    /* ignore */
  }
  const store = readStore();
  store[record.reference.toUpperCase()] = record;
  writeStore(store);
  void upsertReservationInCloud(record);
  pushNotification({
    type: "order",
    title: `Reservation ${record.reference} received`,
    body: `We received your ${record.method} request with ${record.items.length} item(s). We'll confirm shortly.`,
  });
}

/** Look up a reservation in the cloud first, then this browser as a fallback. */
export async function lookupReservationRequest(
  reference: string,
): Promise<ReservationRequest | null> {
  if (!reference.trim()) return null;
  const remote = await fetchReservationFromCloud(reference);
  if (remote) {
    applyRemoteReservation(remote);
    return remote;
  }
  return findReservationRequest(reference);
}

/**
 * Mirror a reservation received from the cloud into this browser, without
 * pushing it back. Returns the previous copy so callers can spot status changes.
 */
export function applyRemoteReservation(record: ReservationRequest) {
  const store = readStore();
  const key = record.reference.toUpperCase();
  const previous = store[key] ?? null;
  if (previous && JSON.stringify(previous) === JSON.stringify(record)) return previous;
  store[key] = record;
  writeStore(store);
  syncSession(record);
  return previous;
}

export function loadReservationRequest(): ReservationRequest | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const current = raw ? (JSON.parse(raw) as ReservationRequest) : null;
    if (!current) return null;
    return findReservationRequest(current.reference) ?? current;
  } catch {
    return null;
  }
}

export function findReservationRequest(reference: string): ReservationRequest | null {
  if (!reference) return null;
  return readStore()[reference.trim().toUpperCase()] ?? null;
}

export function updateReservationRequest(
  reference: string,
  patch: Partial<ReservationRequest>,
): ReservationRequest | null {
  const store = readStore();
  const key = reference.trim().toUpperCase();
  const existing = store[key];
  if (!existing) return null;
  const updated: ReservationRequest = {
    ...existing,
    ...patch,
    reference: existing.reference,
    status: patch.status ?? "edited",
  };
  store[key] = updated;
  writeStore(store);
  syncSession(updated);
  void upsertReservationInCloud(updated);
  pushNotification(
    updated.status === "cancelled"
      ? {
          type: "order",
          title: `Reservation ${updated.reference} cancelled`,
          body: "Your reservation was cancelled. You can create a new request at any time.",
        }
      : {
          type: "order",
          title: `Reservation ${updated.reference} updated`,
          body: "Your reservation details were changed successfully.",
        },
  );
  return updated;
}

export function cancelReservationRequest(reference: string): ReservationRequest | null {
  return updateReservationRequest(reference, { status: "cancelled" });
}

function syncSession(record: ReservationRequest) {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const current = raw ? (JSON.parse(raw) as ReservationRequest) : null;
    if (current && current.reference === record.reference) {
      window.sessionStorage.setItem(KEY, JSON.stringify(record));
    }
  } catch {
    /* ignore */
  }
}


export const methodLabels: Record<ReservationRequest["method"], string> = {
  mail: "Mail-in with free kit",
  store: "Bring items to a store",
  corporate: "Corporate collection",
};

export const timeSlots = [
  "09:00 – 12:00",
  "12:00 – 15:00",
  "15:00 – 18:00",
  "18:00 – 20:00",
] as const;

/** Every reservation known to this browser, newest first. */
export function listReservationRequests(): ReservationRequest[] {
  if (typeof window === "undefined") return [];
  return Object.values(readStore()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
