import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { accountOrders, orderStatusLabels, type OrderStatus } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/account/orders")({
  head: () => ({
    meta: [
      { title: "My Orders | Kaitori Shouten" },
      {
        name: "description",
        content: "Track every buyback order: assessment progress, items, methods and totals.",
      },
      { property: "og:title", content: "My Orders | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Track every buyback order: assessment progress, items, methods and totals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

const filters: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "assessing", label: "Assessing" },
  { value: "shipped", label: "Kit shipped" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
];

function OrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const orders = accountOrders.filter((o) => filter === "all" || o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={filter === item.value ? "default" : "outline"}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {orders.length === 0 && (
        <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No orders in this state.
        </p>
      )}

      {orders.map((order) => (
        <Card key={order.id}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-mono text-sm">{order.id}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {order.date} · {order.method} · {order.store}
              </p>
            </div>
            <Badge variant={order.status === "cancelled" ? "destructive" : "secondary"}>
              {orderStatusLabels[order.status]}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-3">
                  <span>
                    {item.name}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {item.condition} · ×{item.quantity}
                    </span>
                  </span>
                  <span>{formatYen(item.amount)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Total</span>
              <span>{formatYen(order.total)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
