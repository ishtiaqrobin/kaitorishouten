import { getOrdersForEmail } from "@/lib/orders.functions";

export type PaymentStatus = "unpaid" | "processing" | "paid";
export type FulfillmentStatus =
  | "assessing"
  | "kit_shipped"
  | "received"
  | "completed"
  | "cancelled";

export type CustomerOrder = {
  reference: string;
  email: string;
  orderDate: string;
  method: string;
  store: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  items: { name: string; condition: string; quantity: number; amount: number }[];
  total: number;
  updatedAt: string;
};

type OrderRow = {
  reference: string;
  email: string;
  order_date: string;
  method: string;
  store: string;
  payment_status: string;
  fulfillment_status: string;
  items: unknown;
  total: number | string;
  updated_at: string;
};

export const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: "Awaiting payment",
  processing: "Payment processing",
  paid: "Paid",
};

export const fulfillmentLabels: Record<FulfillmentStatus, string> = {
  assessing: "Assessing",
  kit_shipped: "Kit shipped",
  received: "Items received",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const fulfillmentSteps: FulfillmentStatus[] = [
  "kit_shipped",
  "received",
  "assessing",
  "completed",
];

export function rowToOrder(row: OrderRow): CustomerOrder {
  return {
    reference: row.reference,
    email: row.email,
    orderDate: row.order_date,
    method: row.method,
    store: row.store,
    paymentStatus: (row.payment_status as PaymentStatus) ?? "unpaid",
    fulfillmentStatus: (row.fulfillment_status as FulfillmentStatus) ?? "assessing",
    items: Array.isArray(row.items) ? (row.items as CustomerOrder["items"]) : [],
    total: Number(row.total ?? 0),
    updatedAt: row.updated_at,
  };
}

/** All orders belonging to one customer email. */
export async function fetchOrdersForEmail(email: string): Promise<CustomerOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("email", email.trim().toLowerCase())
    .order("order_date", { ascending: false });
  if (error || !data) return [];
  return (data as OrderRow[]).map(rowToOrder);
}

/** Live feed of order inserts/updates from any device. */
export function subscribeToOrderChanges(onChange: (order: CustomerOrder) => void) {
  const channel = supabase
    .channel("orders-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
      const row = payload.new as OrderRow | null;
      if (row?.reference) onChange(rowToOrder(row));
    })
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
