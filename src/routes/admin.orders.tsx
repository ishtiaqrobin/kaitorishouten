import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminHeading } from "@/components/admin-ui";
import { accountOrders, orderStatusLabels } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Orders | Kaitori Shouten Admin" },
      { name: "description", content: "Review incoming buyback orders, assessments and payouts." },
      { property: "og:title", content: "Orders | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Review incoming buyback orders, assessments and payouts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminOrders,
});

function AdminOrders() {
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("all");

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase();
    return accountOrders.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (!q || o.id.toLowerCase().includes(q) || o.store.toLowerCase().includes(q)),
    );
  }, [term, status]);

  return (
    <>
      <AdminHeading title="Orders" lead="All buyback orders across stores and mail-in." />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap gap-3">
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search reference or store"
              className="min-w-[220px] flex-1"
            />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[170px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.entries(orderStatusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs">{o.id}</TableCell>
                    <TableCell>{o.date}</TableCell>
                    <TableCell>{o.method}</TableCell>
                    <TableCell>{o.store}</TableCell>
                    <TableCell>{o.items.length}</TableCell>
                    <TableCell>
                      <Badge variant={o.status === "cancelled" ? "destructive" : "secondary"}>
                        {orderStatusLabels[o.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatYen(o.total)}</TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      No orders match those filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
