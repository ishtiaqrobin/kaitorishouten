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

/** All orders belonging to one customer email, read through the secure server. */
export async function fetchOrdersForEmail(email: string): Promise<CustomerOrder[]> {
  const address = email.trim().toLowerCase();
  if (!address) return [];
  try {
    const rows = await getOrdersForEmail({ data: { email: address } });
    return (rows as OrderRow[]).map(rowToOrder);
  } catch {
    return [];
  }
}

/** Live feed of order changes for one customer, polled from the secure server. */
export function subscribeToOrderChanges(
  email: string,
  onChange: (order: CustomerOrder) => void,
  intervalMs = 10_000,
) {
  if (typeof window === "undefined" || !email) return () => {};
  let stopped = false;
  const seen = new Map<string, string>();

  const tick = async () => {
    const rows = await fetchOrdersForEmail(email);
    if (stopped) return;
    rows.forEach((order) => {
      const previous = seen.get(order.reference);
      seen.set(order.reference, order.updatedAt);
      if (previous && previous !== order.updatedAt) onChange(order);
    });
  };

  void tick();
  const timer = window.setInterval(() => void tick(), intervalMs);

  return () => {
    stopped = true;
    window.clearInterval(timer);
  };
}
