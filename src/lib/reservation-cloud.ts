import {
  getReservationByReference,
  getReservationsByReferences,
  saveReservation,
} from "@/lib/reservations.functions";
import type { ReservationRequest, ReservationStatus } from "@/lib/reservation-request";

type ReservationRow = {
  reference: string;
  status: string;
  name: string;
  email: string;
  phone: string;
  method: string;
  preferred_date: string | null;
  time_slot: string;
  notes: string;
  items: unknown;
  total: number | string;
  created_at: string;
};

export function rowToRequest(row: ReservationRow): ReservationRequest {
  return {
    reference: row.reference,
    status: (row.status as ReservationStatus) ?? "pending",
    createdAt: row.created_at,
    name: row.name,
    email: row.email,
    phone: row.phone,
    method: (row.method as ReservationRequest["method"]) ?? "mail",
    preferredDate: row.preferred_date,
    timeSlot: row.time_slot,
    notes: row.notes,
    items: Array.isArray(row.items) ? (row.items as ReservationRequest["items"]) : [],
    total: Number(row.total ?? 0),
  };
}

/** Store (or update) a reservation in the cloud so every device sees it. */
export async function upsertReservationInCloud(request: ReservationRequest) {
  try {
    await saveReservation({
      data: {
        reference: request.reference,
        status: request.status ?? "pending",
        createdAt: request.createdAt,
        name: request.name,
        email: request.email,
        phone: request.phone,
        method: request.method,
        preferredDate: request.preferredDate,
        timeSlot: request.timeSlot,
        notes: request.notes,
        items: request.items,
        total: request.total,
      },
    });
  } catch (error) {
    console.error("Reservation sync failed", error);
  }
}

/** Look a reservation up in the cloud by its reference number. */
export async function fetchReservationFromCloud(
  reference: string,
): Promise<ReservationRequest | null> {
  try {
    const row = await getReservationByReference({
      data: { reference: reference.trim().toUpperCase() },
    });
    return row ? rowToRequest(row as ReservationRow) : null;
  } catch {
    return null;
  }
}

/** Fetch the cloud copies of several reservations at once. */
export async function fetchReservationsFromCloud(
  references: string[],
): Promise<ReservationRequest[]> {
  const refs = Array.from(new Set(references.map((r) => r.trim().toUpperCase()))).filter(Boolean);
  if (refs.length === 0) return [];
  try {
    const rows = await getReservationsByReferences({ data: { references: refs } });
    return (rows as ReservationRow[]).map(rowToRequest);
  } catch {
    return [];
  }
}

const STORE_KEY = "kaitori-reservation-store";

function knownReferences(): string[] {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? Object.keys(JSON.parse(raw) as Record<string, unknown>) : [];
  } catch {
    return [];
  }
}

/**
 * Live feed of reservation changes. Only reservations whose reference number
 * this browser already holds are checked, and the secure server does the read.
 */
export function subscribeToReservationChanges(
  onChange: (request: ReservationRequest) => void,
  intervalMs = 10_000,
) {
  if (typeof window === "undefined") return () => {};
  let stopped = false;

  const tick = async () => {
    const refs = knownReferences();
    if (refs.length === 0) return;
    const rows = await fetchReservationsFromCloud(refs);
    if (stopped) return;
    rows.forEach(onChange);
  };

  void tick();
  const timer = window.setInterval(() => void tick(), intervalMs);

  return () => {
    stopped = true;
    window.clearInterval(timer);
  };
}
