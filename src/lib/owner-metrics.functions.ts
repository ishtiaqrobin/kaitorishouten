import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type OwnerMetrics = {
  generatedAt: string;
  weekStart: string;
  weekEnd: string;
  reservations: {
    total: number;
    pending: number;
    edited: number;
    cancelled: number;
    thisWeek: number;
    lastWeek: number;
    valueThisWeek: number;
  };
  orders: {
    total: number;
    pending: number;
    fulfilled: number;
    cancelled: number;
    unpaid: number;
    paid: number;
    thisWeek: number;
    pendingValue: number;
    fulfilledValue: number;
    valueThisWeek: number;
  };
  daily: { date: string; reservations: number; orders: number }[];
};

function dayKey(value: string | null | undefined) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

/** Owner-only snapshot of reservation and order volume, including the last 7 days. */
export const getOwnerMetrics = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().max(4000) }).parse(data))
  .handler(async ({ data }): Promise<OwnerMetrics> => {
    const { requireOwner } = await import("./session.server");
    await requireOwner(data.token);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [reservationRes, orderRes] = await Promise.all([
      supabaseAdmin.from("reservations").select("status,total,created_at"),
      supabaseAdmin
        .from("orders")
        .select("payment_status,fulfillment_status,total,order_date,created_at"),
    ]);
    if (reservationRes.error || orderRes.error) throw new Error("Could not load dashboard numbers");

    const now = new Date();
    const startOfToday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const weekStart = new Date(startOfToday.getTime() - 6 * 86_400_000);
    const previousWeekStart = new Date(weekStart.getTime() - 7 * 86_400_000);

    const days: { date: string; reservations: number; orders: number }[] = [];
    for (let i = 0; i < 7; i += 1) {
      days.push({
        date: new Date(weekStart.getTime() + i * 86_400_000).toISOString().slice(0, 10),
        reservations: 0,
        orders: 0,
      });
    }
    const dayIndex = new Map(days.map((d, i) => [d.date, i]));

    const reservationRows = reservationRes.data ?? [];
    const orderRows = orderRes.data ?? [];

    const reservations = {
      total: reservationRows.length,
      pending: 0,
      edited: 0,
      cancelled: 0,
      thisWeek: 0,
      lastWeek: 0,
      valueThisWeek: 0,
    };

    reservationRows.forEach((row) => {
      const status = String(row.status ?? "pending");
      if (status === "pending") reservations.pending += 1;
      else if (status === "edited") reservations.edited += 1;
      else if (status === "cancelled") reservations.cancelled += 1;

      const created = new Date(row.created_at as string);
      if (created >= weekStart) {
        reservations.thisWeek += 1;
        reservations.valueThisWeek += Number(row.total ?? 0);
      } else if (created >= previousWeekStart) {
        reservations.lastWeek += 1;
      }
      const idx = dayIndex.get(dayKey(row.created_at as string));
      if (idx !== undefined) days[idx]!.reservations += 1;
    });

    const orders = {
      total: orderRows.length,
      pending: 0,
      fulfilled: 0,
      cancelled: 0,
      unpaid: 0,
      paid: 0,
      thisWeek: 0,
      pendingValue: 0,
      fulfilledValue: 0,
      valueThisWeek: 0,
    };

    orderRows.forEach((row) => {
      const total = Number(row.total ?? 0);
      const fulfillment = String(row.fulfillment_status ?? "assessing");
      const payment = String(row.payment_status ?? "unpaid");

      if (fulfillment === "completed") {
        orders.fulfilled += 1;
        orders.fulfilledValue += total;
      } else if (fulfillment === "cancelled") {
        orders.cancelled += 1;
      } else {
        orders.pending += 1;
        orders.pendingValue += total;
      }

      if (payment === "paid") orders.paid += 1;
      else orders.unpaid += 1;

      const created = new Date((row.created_at as string) ?? (row.order_date as string));
      if (created >= weekStart) {
        orders.thisWeek += 1;
        orders.valueThisWeek += total;
      }
      const idx = dayIndex.get(dayKey((row.order_date as string) ?? (row.created_at as string)));
      if (idx !== undefined) days[idx]!.orders += 1;
    });

    return {
      generatedAt: now.toISOString(),
      weekStart: weekStart.toISOString().slice(0, 10),
      weekEnd: startOfToday.toISOString().slice(0, 10),
      reservations,
      orders,
      daily: days,
    };
  });
