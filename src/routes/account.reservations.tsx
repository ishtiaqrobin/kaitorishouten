import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Radio, RefreshCw, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatYen } from "@/data/catalog";
import {
  applyRemoteReservation,
  listReservationRequests,
  lookupReservationRequest,
  methodLabels,
  subscribeReservationStore,
  type ReservationRequest,
} from "@/lib/reservation-request";
import {
  fetchReservationsFromCloud,
  subscribeToReservationChanges,
} from "@/lib/reservation-cloud";
import { toast } from "sonner";

export const Route = createFileRoute("/account/reservations")({
  head: () => ({
    meta: [
      { title: "Live Reservation Tracking | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Track all your pending and past buyback reservations in real time, with automatic status updates and reference numbers.",
      },
      { property: "og:title", content: "Live Reservation Tracking | Kaitori Shouten" },
      {
        property: "og:description",
        content:
          "Track all your pending and past buyback reservations in real time, with automatic status updates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReservationsPage,
});

const statusLabels: Record<string, string> = {
  pending: "Pending",
  edited: "Updated",
  cancelled: "Cancelled",
};

function ReservationsPage() {
  const [items, setItems] = useState<ReservationRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [lookup, setLookup] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const readLocal = useCallback(() => {
    setItems(listReservationRequests());
  }, []);

  const refresh = useCallback(async () => {
    const local = listReservationRequests();
    setItems(local);
    if (local.length === 0) return;
    setRefreshing(true);
    const remote = await fetchReservationsFromCloud(local.map((r) => r.reference));
    remote.forEach((record) => applyRemoteReservation(record));
    setItems(listReservationRequests());
    setUpdatedAt(new Date().toLocaleTimeString());
    setRefreshing(false);
  }, []);

  useEffect(() => {
    readLocal();
    void refresh();
    const offStore = subscribeReservationStore(() => {
      readLocal();
      setUpdatedAt(new Date().toLocaleTimeString());
    });
    const offLive = subscribeToReservationChanges((record) => {
      applyRemoteReservation(record);
    });
    return () => {
      offStore();
      offLive();
    };
  }, [readLocal, refresh]);

  const { active, past } = useMemo(
    () => ({
      active: items.filter((i) => (i.status ?? "pending") !== "cancelled"),
      past: items.filter((i) => (i.status ?? "pending") === "cancelled"),
    }),
    [items],
  );

  async function trackReference(event: React.FormEvent) {
    event.preventDefault();
    const reference = lookup.trim();
    if (!reference) return;
    const found = await lookupReservationRequest(reference);
    if (!found) {
      toast.error("No reservation found with that reference number.");
      return;
    }
    setLookup("");
    readLocal();
    toast.success(`Reservation ${found.reference} added to your list.`);
  }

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
            <span className="font-medium">Live tracking on</span>
            <span className="text-muted-foreground">
              {updatedAt ? `· updated ${updatedAt}` : "· waiting for updates"}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw className={refreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh now
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Track another reference</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={trackReference}>
            <Input
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="KS-20260907-AB12CD"
              className="font-mono"
            />
            <Button type="submit">
              <Search className="h-4 w-4" />
              Add to my list
            </Button>
          </form>
        </CardContent>
      </Card>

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
        <>
          <Section title="Pending and active" items={active} emptyText="No active reservations." />
          <Section title="Past and cancelled" items={past} emptyText="Nothing here yet." />
        </>
      )}
    </div>
  );
}

function Section({
  title,
  items,
  emptyText,
}: {
  title: string;
  items: ReservationRequest[];
  emptyText: string;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title} ({items.length})
      </h2>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        items.map((item) => {
          const status = item.status ?? "pending";
          return (
            <Card key={item.reference}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="font-mono text-sm">{item.reference}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {methodLabels[item.method]} · {item.preferredDate ?? "No date"} · {item.timeSlot}
                  </p>
                </div>
                <Badge
                  variant={
                    status === "cancelled"
                      ? "destructive"
                      : status === "edited"
                        ? "default"
                        : "secondary"
                  }
                >
                  {statusLabels[status] ?? status}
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
          );
        })
      )}
    </section>
  );
}
