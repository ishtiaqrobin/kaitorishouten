export type OrderStatus = "assessing" | "paid" | "shipped" | "cancelled";

export type AccountOrder = {
  id: string;
  date: string;
  method: "Mail-in" | "In-store" | "Corporate";
  store: string;
  status: OrderStatus;
  items: { name: string; condition: string; quantity: number; amount: number }[];
  total: number;
};

export type AccountPayment = {
  id: string;
  orderId: string;
  date: string;
  method: "Bank transfer" | "Cash" | "PayPay";
  reference: string;
  amount: number;
  status: "completed" | "processing";
};

export type AccountNotification = {
  id: string;
  date: string;
  type: "order" | "payment" | "promo" | "system";
  title: string;
  body: string;
  unread: boolean;
};

export const accountOrders: AccountOrder[] = [
  {
    id: "KS-20260803-A41C7D",
    date: "2026-08-03",
    method: "Mail-in",
    store: "Mail-in centre",
    status: "assessing",
    items: [
      { name: "iPhone 15 Pro 256GB", condition: "Good", quantity: 1, amount: 118000 },
      { name: "AirPods Pro (2nd gen)", condition: "Fair", quantity: 1, amount: 14500 },
    ],
    total: 132500,
  },
  {
    id: "KS-20260714-77B902",
    date: "2026-07-14",
    method: "In-store",
    store: "Akabane Store",
    status: "paid",
    items: [
      { name: "Nintendo Switch OLED", condition: "Good", quantity: 1, amount: 26800 },
      { name: "Yamazaki 12 Year 700ml", condition: "Sealed", quantity: 2, amount: 96000 },
    ],
    total: 122800,
  },
  {
    id: "KS-20260620-3F1E58",
    date: "2026-06-20",
    method: "Mail-in",
    store: "Mail-in centre",
    status: "shipped",
    items: [{ name: "Sony A7 III body", condition: "Good", quantity: 1, amount: 92000 }],
    total: 92000,
  },
  {
    id: "KS-20260511-90CC12",
    date: "2026-05-11",
    method: "Corporate",
    store: "Ikebukuro Store",
    status: "cancelled",
    items: [{ name: "Galaxy S23 128GB ×5", condition: "Mixed", quantity: 5, amount: 210000 }],
    total: 210000,
  },
];

export const accountPayments: AccountPayment[] = [
  {
    id: "PMT-2026-0714",
    orderId: "KS-20260714-77B902",
    date: "2026-07-14",
    method: "Cash",
    reference: "AKB-COUNTER-2211",
    amount: 122800,
    status: "completed",
  },
  {
    id: "PMT-2026-0623",
    orderId: "KS-20260620-3F1E58",
    date: "2026-06-23",
    method: "Bank transfer",
    reference: "MUFG ****4821",
    amount: 92000,
    status: "completed",
  },
  {
    id: "PMT-2026-0805",
    orderId: "KS-20260803-A41C7D",
    date: "2026-08-05",
    method: "Bank transfer",
    reference: "MUFG ****4821",
    amount: 132500,
    status: "processing",
  },
];

export const accountNotifications: AccountNotification[] = [
  {
    id: "n1",
    date: "2026-08-05",
    type: "order",
    title: "Assessment started for KS-20260803-A41C7D",
    body: "Your parcel arrived at our mail-in centre and assessment has begun. Expect a quote within 24 hours.",
    unread: true,
  },
  {
    id: "n2",
    date: "2026-08-05",
    type: "payment",
    title: "Payment processing",
    body: "A bank transfer of JPY 132,500 has been scheduled to MUFG ****4821.",
    unread: true,
  },
  {
    id: "n3",
    date: "2026-07-14",
    type: "order",
    title: "Payout completed",
    body: "Cash payment for order KS-20260714-77B902 was handed over at Akabane Store.",
    unread: false,
  },
  {
    id: "n4",
    date: "2026-07-01",
    type: "promo",
    title: "Summer whisky bonus: +10%",
    body: "Sealed Japanese whisky receives a 10% bonus on all quotes until 31 August.",
    unread: false,
  },
  {
    id: "n5",
    date: "2026-06-02",
    type: "system",
    title: "New login detected",
    body: "Your account was accessed from a new device in Tokyo, JP.",
    unread: false,
  },
];

export const orderStatusLabels: Record<OrderStatus, string> = {
  assessing: "Assessing",
  paid: "Paid",
  shipped: "Kit shipped",
  cancelled: "Cancelled",
};
