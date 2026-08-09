import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminHeading } from "@/components/admin-ui";
import {
  cancelReservationRequest,
  findReservationRequest,
  loadReservationRequest,
  methodLabels,
  type ReservationRequest,
} from "@/lib/reservation-request";
import { formatYen } from "@/data/catalog";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reservations")({
  head: () => ({
    meta: [
      { title: "Reservations | Kaitori Shouten Admin" },
      {
        name: "description",
        content: "Look up customer reservation requests and manage their status.",
      },
      { property: "og:title", content: "Reservations | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Look up customer reservation requests and manage their status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminReservations,
});

function AdminReservations() {
  const [reference, setReference] = useState("");
  const [found, setFound] = useState<ReservationRequest | null>(() =>
    typeof window === "undefined" ? null : loadReservationRequest(),
  );
  const [error, setError] = useState("");

  function lookup(event: React.FormEvent) {
    event.preventDefault();
    const match = findReservationRequest(reference);
    if (!match) {
      setFound(null);
      setError("No reservation found with that reference.");
      return;
    }
    setError("");
    setFound(match);
  }

  return (
    <>
      <AdminHeading
        title="Reservations"
        lead="Search a reference number to review or cancel a booking."
      />

      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">Find a reservation</CardTitle>
          <CardDescription>Reference numbers look like KS-20260101-A1B2C3.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-wrap items-end gap-3" onSubmit={lookup}>
            <div className="min-w-[240px] flex-1 space-y-2">
              <Label htmlFor="ref">Reference number</Label>
              <Input
                id="ref"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="KS-20260101-A1B2C3"
              />
            </div>
            <Button type="submit">Look up</Button>
          </form>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {found && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle className="font-mono text-base">{found.reference}</CardTitle>
              <CardDescription>
                {found.name} · {found.email} · {found.phone}
              </CardDescription>
            </div>
            <Badge variant={found.status === "cancelled" ? "destructive" : "secondary"}>
              {found.status ?? "pending"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid gap-3 sm:grid-cols-3">
              <Detail label="Method" value={methodLabels[found.method]} />
              <Detail label="Preferred date" value={found.preferredDate ?? "Not set"} />
              <Detail label="Time slot" value={found.timeSlot || "Not set"} />
            </dl>
            <div className="rounded-md border border-border">
              {found.items.map((item) => (
                <div
                  key={`${item.productId}-${item.condition}`}
                  className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.condition} · qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatYen(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                Estimated total <span className="font-semibold">{formatYen(found.total)}</span>
              </p>
              <Button
                variant="destructive"
                disabled={found.status === "cancelled"}
                onClick={() => {
                  const next = cancelReservationRequest(found.reference);
                  if (next) {
                    setFound(next);
                    toast.success("Reservation cancelled");
                  }
                }}
              >
                Cancel reservation
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}
