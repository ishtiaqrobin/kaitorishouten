import type { Condition } from "@/data/catalog";

export type ReservationRequestItem = {
  productId: string;
  name: string;
  condition: Condition;
  quantity: number;
  lineTotal: number;
};

export type ReservationStatus = "active" | "cancelled";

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
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KS-${stamp}-${rand}`;
}

export function saveReservationRequest(request: ReservationRequest) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(request));
  } catch {
    /* ignore */
  }
}

export function loadReservationRequest(): ReservationRequest | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ReservationRequest) : null;
  } catch {
    return null;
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
