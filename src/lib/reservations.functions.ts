import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const REFERENCE_PATTERN = /^KS-\d{8}-[A-Z0-9]{4,10}$/;

const referenceSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(REFERENCE_PATTERN, "Invalid reservation reference");

const itemSchema = z.object({
  productId: z.string().max(120),
  name: z.string().max(200),
  condition: z.string().max(40),
  quantity: z.number().int().min(1).max(999),
  lineTotal: z.number().min(0).max(100_000_000),
});

const recordSchema = z.object({
  reference: referenceSchema,
  status: z.enum(["pending", "edited", "cancelled"]).default("pending"),
  createdAt: z.string().max(40),
  name: z.string().max(120).default(""),
  email: z.string().max(200).default(""),
  phone: z.string().max(60).default(""),
  method: z.enum(["mail", "store", "corporate"]),
  preferredDate: z.string().max(40).nullable().default(null),
  timeSlot: z.string().max(60).default(""),
  notes: z.string().max(2000).default(""),
  items: z.array(itemSchema).max(50).default([]),
  total: z.number().min(0).max(100_000_000).default(0),
});

const SELECT_COLUMNS =
  "reference,status,name,email,phone,method,preferred_date,time_slot,notes,items,total,created_at";

/** Read one reservation. The exact reference number acts as the access token. */
export const getReservationByReference = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ reference: referenceSchema }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("reservations")
      .select(SELECT_COLUMNS)
      .eq("reference", data.reference)
      .maybeSingle();
    if (error) throw new Error("Could not load that reservation");
    return row ?? null;
  });

/** Read several reservations the visitor already holds references for. */
export const getReservationsByReferences = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => {
    const parsed = z
      .object({ references: z.array(z.string().trim().toUpperCase().max(60)).max(100) })
      .parse(data);
    // Skip stray/legacy entries instead of failing the whole lookup.
    return { references: parsed.references.filter((ref) => REFERENCE_PATTERN.test(ref)).slice(0, 50) };
  })
  .handler(async ({ data }) => {
    const refs = Array.from(new Set(data.references));
    if (refs.length === 0) return [];
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("reservations")
      .select(SELECT_COLUMNS)
      .in("reference", refs);
    if (error) throw new Error("Could not load reservations");
    return rows ?? [];
  });

/**
 * Create a reservation, or update one when the caller proves ownership by
 * supplying the same email address stored on the existing reservation.
 */
export const saveReservation = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => recordSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("reservations")
      .select("reference,email")
      .eq("reference", data.reference)
      .maybeSingle();

    if (
      existing &&
      (existing.email ?? "").trim().toLowerCase() !== data.email.trim().toLowerCase()
    ) {
      throw new Error("This reservation belongs to another customer");
    }

    const row = {
      reference: data.reference,
      status: data.status,
      name: data.name,
      email: data.email,
      phone: data.phone,
      method: data.method,
      preferred_date: data.preferredDate,
      time_slot: data.timeSlot,
      notes: data.notes,
      items: data.items,
      total: data.total,
      created_at: data.createdAt,
    };

    const { error } = await supabaseAdmin
      .from("reservations")
      .upsert(row, { onConflict: "reference" });
    if (error) throw new Error("Could not save that reservation");
    return { ok: true };
  });
