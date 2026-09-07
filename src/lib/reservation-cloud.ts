import { supabase } from "@/integrations/supabase/client";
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

function requestToRow(request: ReservationRequest) {
  return {
    reference: request.reference,
    status: request.status ?? "pending",
    name: request.name,
    email: request.email,
    phone: request.phone,
    method: request.method,
    preferred_date: request.preferredDate,
    time_slot: request.timeSlot,
    notes: request.notes,
    items: request.items,
    total: request.total,
    created_at: request.createdAt,
  };
}

/** Store (or update) a reservation in the cloud so every device sees it. */
export async function upsertReservationInCloud(request: ReservationRequest) {
  const { error } = await supabase
    .from("reservations")
    .upsert(requestToRow(request), { onConflict: "reference" });
  if (error) console.error("Reservation sync failed", error);
}

/** Look a reservation up in the cloud by its reference number. */
export async function fetchReservationFromCloud(
  reference: string,
): Promise<ReservationRequest | null> {
  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .eq("reference", reference.trim().toUpperCase())
    .maybeSingle();
  if (error || !data) return null;
  return rowToRequest(data as ReservationRow);
}

/** Live feed of reservation inserts/updates from any device. */
export function subscribeToReservationChanges(
  onChange: (request: ReservationRequest) => void,
) {
  const channel = supabase
    .channel("reservations-live")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reservations" },
      (payload) => {
        const row = payload.new as ReservationRow | null;
        if (row?.reference) onChange(rowToRequest(row));
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

/** Fetch the cloud copies of several reservations at once. */
export async function fetchReservationsFromCloud(
  references: string[],
): Promise<ReservationRequest[]> {
  const refs = Array.from(new Set(references.map((r) => r.trim().toUpperCase()))).filter(Boolean);
  if (refs.length === 0) return [];
  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .in("reference", refs);
  if (error || !data) return [];
  return (data as ReservationRow[]).map(rowToRequest);
}
