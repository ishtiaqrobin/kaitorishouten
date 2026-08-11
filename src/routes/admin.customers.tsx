import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminHeading } from "@/components/admin-ui";
import { demoAccounts } from "@/lib/demo-auth";
import { accountOrders } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({
    meta: [
      { title: "Customers | Kaitori Shouten Admin" },
      { name: "description", content: "Customer accounts, tiers and lifetime buyback value." },
      { property: "og:title", content: "Customers | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Customer accounts, tiers and lifetime buyback value.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminCustomers,
});

function AdminCustomers() {
  const lifetime = accountOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <>
      <AdminHeading title="Customers" lead="Registered demo accounts and their activity." />
      <Card>
        <CardContent className="overflow-x-auto pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Member since</TableHead>
                <TableHead className="text-right">Lifetime value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {demoAccounts.map((account) => (
                <TableRow key={account.email}>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{account.email}</TableCell>
                  <TableCell className="text-sm">{account.phone}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{account.tier}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={account.role === "customer" ? "outline" : "default"}>
                      {account.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{account.memberSince}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatYen(account.role === "customer" ? lifetime : 0)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
