import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CheckCircle2, Download } from "lucide-react";
import { downloadReservationPdf } from "@/lib/reservation-pdf";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { conditionLabels, formatYen } from "@/data/catalog";
import { useLiveReservation } from "@/hooks/use-live-reservation";
import {
  loadReservationRequest,
  methodLabels,
  type ReservationRequest,
} from "@/lib/reservation-request";

export const Route = createFileRoute("/reservation-confirmed")({
  head: () => ({
    meta: [
      { title: "Reservation confirmed | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Your buyback reservation is confirmed. Review your reference number, requested date and quoted total.",
      },
      { property: "og:title", content: "Reservation confirmed | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Your buyback reservation reference, requested date and quoted total.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReservationConfirmedPage,
});

function ReservationConfirmedPage() {
  const [initial, setInitial] = useState<ReservationRequest | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setInitial(loadReservationRequest());
    setReady(true);
  }, []);

  // Live copy from the cloud, so status changes show up without a refresh.
  const live = useLiveReservation(initial?.reference ?? null);
  const request = live ?? initial;

  if (!ready) return null;

  if (!request) {
    return (
      <>
        <PageHeader title="No reservation found" crumbs={[{ label: "Reservation" }]} />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            We couldn't find a recent reservation in this browser session.
          </p>
          <Button asChild className="mt-8">
            <Link to="/reserve">Start a reservation</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Reservation confirmed"
        lead="We've locked in your quoted prices for seven days."
        crumbs={[{ label: "Reservation" }]}
      />

      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-band p-6">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-price" />
          <div>
            <p className="text-sm font-bold">Reference {request.reference}</p>
            <p className="text-xs text-muted-foreground">
              Requested on {format(new Date(request.createdAt), "d MMM yyyy, HH:mm")}
            </p>
          </div>
        </div>

        <h2 className="mt-10 text-base font-bold">Request details</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Name</dt>
            <dd className="font-medium">{request.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="font-medium">{request.email}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="font-medium">{request.phone}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Method</dt>
            <dd className="font-medium">{methodLabels[request.method]}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Requested date</dt>
            <dd className="font-medium">
              {request.preferredDate
                ? format(new Date(request.preferredDate), "EEEE d MMMM yyyy")
                : "No preference"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Time slot</dt>
            <dd className="font-medium">{request.timeSlot}</dd>
          </div>
        </dl>

        {request.notes && (
          <p className="mt-6 rounded-md border border-border p-4 text-sm text-muted-foreground">
            {request.notes}
          </p>
        )}

        <h2 className="mt-10 text-base font-bold">Requested items</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          {request.items.map((item) => (
            <div
              key={`${item.productId}-${item.condition}`}
              className="flex items-center justify-between gap-4 border-b border-border p-4 text-sm last:border-0"
            >
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {conditionLabels[item.condition]} × {item.quantity}
                </p>
              </div>
              <span className="font-bold text-price">{formatYen(item.lineTotal)}</span>
            </div>
          ))}
          <div className="flex items-baseline justify-between bg-band p-4">
            <span className="text-sm font-bold">Estimated total</span>
            <span className="text-xl font-black text-price">{formatYen(request.total)}</span>
          </div>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Demo site: nothing was actually sent. On the live service you would receive a
          confirmation email with your ID verification link and a prepaid shipping label.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => downloadReservationPdf(request)}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button asChild>
            <Link to="/manage-reservation">Change or cancel this reservation</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/reservation-status">Track status</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/reserve">Start another reservation</Link>
          </Button>
        </div>

      </div>
    </>
  );
}
