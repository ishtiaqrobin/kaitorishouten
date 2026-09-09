import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Mail,
  Package,
  RefreshCw,
  ShoppingCart,
  Tags,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminHeading, StatCard } from "@/components/admin-ui";
import { useAdminState } from "@/components/admin-data";
import { accountOrders, accountPayments, orderStatusLabels } from "@/data/account";
import { formatYen } from "@/data/catalog";
import { readToken } from "@/lib/demo-auth";
import { getOwnerMetrics, type OwnerMetrics } from "@/lib/owner-metrics.functions";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Owner Dashboard | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Owner console overview: total reservations, pending vs fulfilled orders and the weekly summary.",
      },
      { property: "og:title", content: "Owner Dashboard | Kaitori Shouten" },
      {
        property: "og:description",
        content:
          "Owner console overview: total reservations, pending vs fulfilled orders and the weekly summary.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboard,
});

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2 rounded-full bg-muted">
      <div
        className="h-2 rounded-full bg-primary transition-[width]"
        style={{ width: `${max ? (value / max) * 100 : 0}%` }}
      />
    </div>
  );
}

function AdminDashboard() {
  const state = useAdminState();
  const [metrics, setMetrics] = useState<OwnerMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = readToken();
    if (!token) return;
    setLoading(true);
    try {
      const result = await getOwnerMetrics({ data: { token } });
      setMetrics(result);
      setError(null);
    } catch {
      setError("Could not load live numbers right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const activeProducts = state.products.filter((p) => p.status === "active");
  const variants = state.products.reduce((n, p) => n + p.variants.length, 0);
  const liveBanners = state.banners.filter((b) => b.status === "active");
  const revenue = accountPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  const maxDay = Math.max(
    1,
    ...(metrics?.daily.map((d) => d.reservations + d.orders) ?? [1]),
  );
  const weekDelta = metrics
    ? metrics.reservations.thisWeek - metrics.reservations.lastWeek
    : 0;

  return (
    <>
      <AdminHeading
        title="Owner dashboard"
        lead="Live reservation and order numbers, refreshed automatically."
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void load()} disabled={loading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button asChild>
              <Link to="/admin/products/$id" params={{ id: "new" }}>
                New product
              </Link>
            </Button>
          </div>
        }
      />

      {error && (
        <p className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<CalendarClock className="h-4 w-4" />}
          label="Total reservations"
          value={metrics ? String(metrics.reservations.total) : "—"}
          hint={
            metrics
              ? `${metrics.reservations.pending} pending · ${metrics.reservations.cancelled} cancelled`
              : "Loading…"
          }
        />
        <StatCard
          icon={<Clock className="h-4 w-4" />}
          label="Pending orders"
          value={metrics ? String(metrics.orders.pending) : "—"}
          hint={metrics ? `${formatYen(metrics.orders.pendingValue)} in progress` : "Loading…"}
        />
        <StatCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Fulfilled orders"
          value={metrics ? String(metrics.orders.fulfilled) : "—"}
          hint={metrics ? `${formatYen(metrics.orders.fulfilledValue)} completed` : "Loading…"}
        />
        <StatCard
          icon={<ShoppingCart className="h-4 w-4" />}
          label="Paid out"
          value={formatYen(revenue)}
          hint={metrics ? `${metrics.orders.total} orders on file` : "Loading…"}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Last 7 days</CardTitle>
            <CardDescription>
              {metrics
                ? `${metrics.weekStart} → ${metrics.weekEnd}`
                : "Collecting this week's activity…"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(metrics?.daily ?? []).map((day) => (
              <div key={day.date} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{day.date.slice(5)}</span>
                  <span className="text-muted-foreground">
                    {day.reservations} reservation(s) · {day.orders} order(s)
                  </span>
                </div>
                <Bar value={day.reservations + day.orders} max={maxDay} />
              </div>
            ))}
            {!metrics && <p className="text-sm text-muted-foreground">Loading…</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">Weekly summary email</CardTitle>
              <CardDescription>
                These are the numbers that go out every Monday morning.
              </CardDescription>
            </div>
            <Mail className="mt-1 h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">New reservations</dt>
                <dd className="font-semibold">
                  {metrics?.reservations.thisWeek ?? "—"}
                  {metrics && (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      {weekDelta >= 0 ? "+" : ""}
                      {weekDelta} vs last week
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Reservations total</dt>
                <dd className="font-semibold">{metrics?.reservations.total ?? "—"}</dd>
              </div>
              <div className="flex justify-between rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Pending orders</dt>
                <dd className="font-semibold">{metrics?.orders.pending ?? "—"}</dd>
              </div>
              <div className="flex justify-between rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Fulfilled orders</dt>
                <dd className="font-semibold">{metrics?.orders.fulfilled ?? "—"}</dd>
              </div>
              <div className="flex justify-between rounded-md border border-border px-3 py-2">
                <dt className="text-muted-foreground">Value this week</dt>
                <dd className="font-semibold">
                  {metrics ? formatYen(metrics.orders.valueThisWeek) : "—"}
                </dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              Sending is switched on once a sender domain is connected to this store.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={<Package className="h-4 w-4" />}
          label="Products"
          value={String(state.products.length)}
          hint={`${activeProducts.length} active · ${variants} variants`}
        />
        <StatCard
          icon={<Tags className="h-4 w-4" />}
          label="Categories"
          value={String(state.categories.length)}
          hint={`${state.categories.filter((c) => !c.parent).length} top-level groups`}
        />
        <StatCard
          icon={<ImageIcon className="h-4 w-4" />}
          label="Banners"
          value={String(state.banners.length)}
          hint={`${liveBanners.length} live on site`}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Latest orders</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/orders">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {accountOrders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
              >
                <div>
                  <p className="font-mono text-sm">{order.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.date} · {order.method} · {order.store}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={order.status === "cancelled" ? "destructive" : "secondary"}>
                    {orderStatusLabels[order.status]}
                  </Badge>
                  <span className="text-sm font-semibold">{formatYen(order.total)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recently updated products</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/products">
                Manage <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.products.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {product.brand} · {product.variants.length} variant(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={product.status === "active" ? "secondary" : "outline"}>
                    {product.status}
                  </Badge>
                  <span className="text-sm font-semibold">{formatYen(product.prices.sealed)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
