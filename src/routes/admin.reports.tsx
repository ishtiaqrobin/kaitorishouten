import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Package, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminHeading, StatCard } from "@/components/admin-ui";
import { useAdminState } from "@/components/admin-data";
import { accountOrders, accountPayments } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({
    meta: [
      { title: "Reports | Kaitori Shouten Admin" },
      { name: "description", content: "Buyback performance by category, method and payout status." },
      { property: "og:title", content: "Reports | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Buyback performance by category, method and payout status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminReports,
});

function AdminReports() {
  const state = useAdminState();
  const total = accountOrders.reduce((sum, o) => sum + o.total, 0);
  const avg = accountOrders.length ? Math.round(total / accountOrders.length) : 0;
  const pending = accountPayments.filter((p) => p.status === "processing");

  const byGroup = state.categories
    .filter((c) => !c.parent)
    .map((g) => ({
      name: g.name,
      count: state.products.filter((p) => p.group === g.slug).length,
    }));
  const max = Math.max(1, ...byGroup.map((g) => g.count));

  const byMethod = ["Mail-in", "In-store", "Corporate"].map((method) => ({
    method,
    count: accountOrders.filter((o) => o.method === method).length,
    value: accountOrders.filter((o) => o.method === method).reduce((s, o) => s + o.total, 0),
  }));

  return (
    <>
      <AdminHeading title="Reports" lead="Snapshot metrics from the demo dataset." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<TrendingUp className="h-4 w-4" />} label="Gross buyback" value={formatYen(total)} />
        <StatCard icon={<BarChart3 className="h-4 w-4" />} label="Average order" value={formatYen(avg)} />
        <StatCard
          icon={<Package className="h-4 w-4" />}
          label="Catalogue size"
          value={String(state.products.length)}
        />
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Pending payouts"
          value={String(pending.length)}
          hint={formatYen(pending.reduce((s, p) => s + p.amount, 0))}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Products by category</CardTitle>
            <CardDescription>Distribution across top-level groups.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {byGroup.map((g) => (
              <div key={g.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{g.name}</span>
                  <span className="text-muted-foreground">{g.count}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${(g.count / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by method</CardTitle>
            <CardDescription>Where customers sell their items.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {byMethod.map((m) => (
              <div
                key={m.method}
                className="flex items-center justify-between rounded-md border border-border p-3"
              >
                <div>
                  <p className="text-sm font-medium">{m.method}</p>
                  <p className="text-xs text-muted-foreground">{m.count} order(s)</p>
                </div>
                <span className="text-sm font-semibold">{formatYen(m.value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
