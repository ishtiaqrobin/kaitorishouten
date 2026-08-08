import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatYen } from "@/data/catalog";
import { methodLabels, type ReservationRequest } from "@/lib/reservation-request";

export const Route = createFileRoute("/account/reservations")({
  head: () => ({
    meta: [
      { title: "My Reservations | Kaitori Shouten" },
      {
        name: "description",
        content: "Reservation requests you have submitted, with status, dates and reference numbers.",
      },
      { property: "og:title", content: "My Reservations | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Reservation requests you have submitted, with status, dates and reference numbers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReservationsPage,
});

function ReservationsPage() {
  const [items, setItems] = useState<ReservationRequest[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("kaitori-reservation-store");
      const store = raw ? (JSON.parse(raw) as Record<string, ReservationRequest>) : {};
      setItems(
        Object.values(store).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      );
    } catch {
      setItems([]);
    }
  }, []);

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            You have no reservation requests yet.
            <div className="mt-4">
              <Button asChild>
                <Link to="/reserve">Start a reservation</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.reference}>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="font-mono text-sm">{item.reference}</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {methodLabels[item.method]} · {item.preferredDate ?? "No date"} · {item.timeSlot}
                </p>
              </div>
              <Badge variant={item.status === "cancelled" ? "destructive" : "secondary"}>
                {item.status ?? "pending"}
              </Badge>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                {item.items.length} item(s) · {formatYen(item.total)}
              </span>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to="/reservation-status">Track</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/manage-reservation">Change or cancel</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
