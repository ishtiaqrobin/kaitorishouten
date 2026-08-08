import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, CreditCard, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-context";
import { accountNotifications, accountOrders, accountPayments, orderStatusLabels } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/account/")({
  head: () => ({
    meta: [
      { title: "Account Overview | Kaitori Shouten" },
      {
        name: "description",
        content: "Snapshot of your buyback orders, payouts and unread notifications.",
      },
      { property: "og:title", content: "Account Overview | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Snapshot of your buyback orders, payouts and unread notifications.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountOverview,
});

function AccountOverview() {
  const { user } = useAuth();
  const paidTotal = accountPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);
  const openOrders = accountOrders.filter((o) => o.status === "assessing" || o.status === "shipped");
  const unread = accountNotifications.filter((n) => n.unread);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Package className="h-4 w-4" />} label="Open orders" value={String(openOrders.length)} />
        <StatCard icon={<CreditCard className="h-4 w-4" />} label="Total paid out" value={formatYen(paidTotal)} />
        <StatCard icon={<Bell className="h-4 w-4" />} label="Unread notices" value={String(unread.length)} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent orders</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link to="/account/orders">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {accountOrders.slice(0, 3).map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
            >
              <div>
                <p className="font-mono text-sm">{order.id}</p>
                <p className="text-xs text-muted-foreground">
                  {order.date} · {order.method} · {order.items.length} item(s)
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

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Membership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Tier: </span>
              {user?.tier}
            </p>
            <p>
              <span className="text-muted-foreground">Member since: </span>
              {user?.memberSince}
            </p>
            <p>
              <span className="text-muted-foreground">Email: </span>
              {user?.email}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest notification</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="font-medium">{accountNotifications[0]?.title}</p>
            <p className="mt-1 text-muted-foreground">{accountNotifications[0]?.body}</p>
            <Button asChild variant="ghost" size="sm" className="mt-3 px-0">
              <Link to="/account/notifications">
                All notifications <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-primary">
          {icon}
        </span>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
