import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Read the orders that belong to one customer email address. */
export const getOrdersForEmail = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z
      .object({ email: z.string().trim().toLowerCase().email().max(200) })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("orders")
      .select(
        "reference,email,order_date,method,store,payment_status,fulfillment_status,items,total,updated_at",
      )
      .eq("email", data.email)
      .order("order_date", { ascending: false });
    if (error) throw new Error("Could not load your orders");
    return rows ?? [];
  });
