import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Radio, RefreshCw, CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/components/auth-context";
import { formatYen } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  fetchOrdersForEmail,
  fulfillmentLabels,
  fulfillmentSteps,
  paymentLabels,
  subscribeToOrderChanges,
  type CustomerOrder,
  type FulfillmentStatus,
} from "@/lib/order-cloud";

export const Route = createFileRoute("/account/orders")({
  head: () => ({
    meta: [
      { title: "Live Order Status | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Follow every buyback order in real time: payment progress, fulfilment steps, items and totals update automatically.",
      },
      { property: "og:title", content: "Live Order Status | Kaitori Shouten" },
      {
        property: "og:description",
        content:
          "Follow every buyback order in real time: payment progress, fulfilment steps, items and totals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

const filters: { value: FulfillmentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "kit_shipped", label: "Kit shipped" },
  { value: "received", label: "Items received" },
  { value: "assessing", label: "Assessing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function OrdersPage() {
  const { user } = useAuth();
  const email = user?.email ?? "";
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [filter, setFilter] = useState<FulfillmentStatus | "all">("all");

  const load = useCallback(async () => {
    if (!email) return;
    setRefreshing(true);
    const rows = await fetchOrdersForEmail(email);
    setOrders(rows);
    setUpdatedAt(new Date().toLocaleTimeString());
    setRefreshing(false);
    setLoading(false);
  }, [email]);

  useEffect(() => {
    void load();
    const off = subscribeToOrderChanges((order) => {
      if (order.email.toLowerCase() !== email.toLowerCase()) return;
      setOrders((prev) => {
        const exists = prev.some((o) => o.reference === order.reference);
        const next = exists
          ? prev.map((o) => (o.reference === order.reference ? order : o))
          : [order, ...prev];
        return next.sort((a, b) => b.orderDate.localeCompare(a.orderDate));
      });
      setUpdatedAt(new Date().toLocaleTimeString());
      toast.info(`Order ${order.reference} updated`, {
        description: `${fulfillmentLabels[order.fulfillmentStatus]} · ${paymentLabels[order.paymentStatus]}`,
      });
    });
    return off;
  }, [load, email]);

  const visible = useMemo(
    () => orders.filter((o) => filter === "all" || o.fulfillmentStatus === filter),
    [orders, filter],
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            <Radio className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Live order tracking on</span>
            <span className="text-muted-foreground">
              {updatedAt ? `· updated ${updatedAt}` : "· waiting for updates"}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={refreshing}>
            <RefreshCw className={refreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh now
          </Button>
        </CardContent>
      </Card>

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

      {loading && (
        <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Loading your orders…
        </p>
      )}

      {!loading && visible.length === 0 && (
        <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No orders in this state.
        </p>
      )}

      {visible.map((order) => (
        <Card key={order.reference}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="font-mono text-sm">{order.reference}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {order.orderDate} · {order.method} · {order.store}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  order.paymentStatus === "paid"
                    ? "default"
                    : order.paymentStatus === "processing"
                      ? "secondary"
                      : "outline"
                }
              >
                {paymentLabels[order.paymentStatus]}
              </Badge>
              <Badge variant={order.fulfillmentStatus === "cancelled" ? "destructive" : "secondary"}>
                {fulfillmentLabels[order.fulfillmentStatus]}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {order.fulfillmentStatus !== "cancelled" && (
              <>
                <ol className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
                  {fulfillmentSteps.map((step) => {
                    const reached =
                      fulfillmentSteps.indexOf(order.fulfillmentStatus) >=
                      fulfillmentSteps.indexOf(step);
                    return (
                      <li
                        key={step}
                        className={cn(
                          "flex items-center gap-1.5 text-xs",
                          reached ? "font-medium text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {reached ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" />
                        )}
                        {fulfillmentLabels[step]}
                      </li>
                    );
                  })}
                </ol>
                <Separator className="mb-3" />
              </>
            )}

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
