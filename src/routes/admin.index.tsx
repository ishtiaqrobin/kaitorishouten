import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Image as ImageIcon, Package, ShoppingCart, Tags } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminHeading, StatCard } from "@/components/admin-ui";
import { useAdminState } from "@/components/admin-data";
import { accountOrders, accountPayments, orderStatusLabels } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | Kaitori Shouten" },
      {
        name: "description",
        content: "Owner console overview: catalogue size, live banners, orders and payouts.",
      },
      { property: "og:title", content: "Admin Dashboard | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Owner console overview: catalogue size, live banners, orders and payouts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const state = useAdminState();
  const activeProducts = state.products.filter((p) => p.status === "active");
  const variants = state.products.reduce((n, p) => n + p.variants.length, 0);
  const liveBanners = state.banners.filter((b) => b.status === "active");
  const revenue = accountPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <AdminHeading
        title="Dashboard"
        lead="Everything happening across the buyback store."
        action={
          <Button asChild>
            <Link to="/admin/products/$id" params={{ id: "new" }}>
              New product
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
        <StatCard
          icon={<ShoppingCart className="h-4 w-4" />}
          label="Paid out"
          value={formatYen(revenue)}
          hint={`${accountOrders.length} recent orders`}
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
