import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { accountPayments } from "@/data/account";
import { formatYen } from "@/data/catalog";

export const Route = createFileRoute("/account/payments")({
  head: () => ({
    meta: [
      { title: "Payment History | Kaitori Shouten" },
      {
        name: "description",
        content: "Every payout you have received: method, reference, amount and status.",
      },
      { property: "og:title", content: "Payment History | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Every payout you have received: method, reference, amount and status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const total = accountPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Payment history</CardTitle>
        <p className="text-sm text-muted-foreground">
          Total received to date: <span className="font-semibold text-foreground">{formatYen(total)}</span>
        </p>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accountPayments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{payment.date}</TableCell>
                <TableCell className="font-mono text-xs">{payment.orderId}</TableCell>
                <TableCell>{payment.method}</TableCell>
                <TableCell className="text-muted-foreground">{payment.reference}</TableCell>
                <TableCell>
                  <Badge variant={payment.status === "completed" ? "secondary" : "outline"}>
                    {payment.status === "completed" ? "Completed" : "Processing"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatYen(payment.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
