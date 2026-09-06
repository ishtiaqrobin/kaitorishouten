import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { Search, Package, PenLine, XCircle, Clock, Download } from "lucide-react";
import { downloadReservationPdf } from "@/lib/reservation-pdf";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { conditionLabels, formatYen } from "@/data/catalog";
import { useLiveReservation } from "@/hooks/use-live-reservation";
import {
  lookupReservationRequest,
  methodLabels,
  type ReservationRequest,
  type ReservationStatus,
} from "@/lib/reservation-request";

export const Route = createFileRoute("/reservation-status")({
  head: () => ({
    meta: [
      { title: "Track your reservation | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Enter your reservation reference number to see the current status of your buyback request: pending, edited or cancelled.",
      },
      { property: "og:title", content: "Track your reservation | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Check the status of your buyback reservation with your reference number.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReservationStatusPage,
});

const statusConfig: Record<
  ReservationStatus,
  { label: string; variant: "default" | "secondary" | "destructive"; icon: typeof Clock }
> = {
  pending: { label: "Pending", variant: "default", icon: Clock },
  edited: { label: "Edited", variant: "secondary", icon: PenLine },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
};

function ReservationStatusPage() {
  const [reference, setReference] = useState("");
  const [tracked, setTracked] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [searching, setSearching] = useState(false);

  // Live copy: refreshes automatically when the reservation changes anywhere.
  const request: ReservationRequest | null = useLiveReservation(tracked);
  const config = request ? statusConfig[request.status ?? "pending"] : null;

  return (
    <>
      <PageHeader
        title="Track your reservation"
        lead="Enter the reference number from your confirmation to see the current status and details of your request."
        crumbs={[{ label: "Reservation" }]}
      />

      <div className="mx-auto max-w-3xl px-4 py-12">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setSearching(true);
            void lookupReservationRequest(reference).then((found) => {
              setSearching(false);
              if (!found) {
                setTracked(null);
                setNotFound(true);
                return;
              }
              setNotFound(false);
              setTracked(found.reference);
            });
          }}
        >
          <div className="min-w-56 flex-1 space-y-2">
            <Label htmlFor="reference">Reference number</Label>
            <Input
              id="reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="KS-20260805-A1B2"
              required
            />
          </div>
          <Button type="submit" disabled={searching}>
            <Search className="mr-2 h-4 w-4" />
            {searching ? "Checking…" : "Track status"}
          </Button>
        </form>

        {notFound && (
          <div className="mt-6 rounded-md border border-border p-4 text-sm text-muted-foreground">
            <p>No reservation matches that reference.</p>
            <p className="mt-1">
              Double-check the reference on your confirmation, or{" "}
              <Link to="/reserve" className="underline hover:text-primary">
                start a new reservation
              </Link>
              .
            </p>
          </div>
        )}

        {request && config && (
          <div className="mt-10 space-y-8">
            <div className="rounded-lg border border-border bg-band p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Reference {request.reference}</p>
                  <p className="text-xs text-muted-foreground">
                    Requested on {format(new Date(request.createdAt), "d MMM yyyy, HH:mm")}
                  </p>
                </div>
                <Badge variant={config.variant} className="gap-1.5">
                  <config.icon className="h-3.5 w-3.5" />
                  {config.label}
                </Badge>
              </div>
            </div>

            <section>
              <h2 className="text-base font-bold">Status timeline</h2>
              <ol className="mt-4 space-y-0">
                <TimelineItem
                  icon={Package}
                  title="Request received"
                  date={request.createdAt}
                  isActive={request.status === "pending"}
                  isDone
                  description="Your reservation is being reviewed and prices are held for seven days."
                />
                <TimelineItem
                  icon={PenLine}
                  title="Request updated"
                  isActive={request.status === "edited"}
                  isDone={request.status === "edited" || request.status === "cancelled"}
                  description="You made changes to your contact details, method, date or notes."
                />
                <TimelineItem
                  icon={XCircle}
                  title="Request cancelled"
                  isActive={request.status === "cancelled"}
                  isDone={request.status === "cancelled"}
                  description="This reservation has been cancelled. You can start a new reservation any time."
                />
              </ol>
            </section>

            <Separator />

            <section>
              <h2 className="text-base font-bold">Request details</h2>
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
                <p className="mt-4 rounded-md border border-border p-4 text-sm text-muted-foreground">
                  {request.notes}
                </p>
              )}
            </section>

            <section>
              <h2 className="text-base font-bold">Reserved items</h2>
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
            </section>

            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => downloadReservationPdf(request)}>
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
              {request.status !== "cancelled" && (
                <Button asChild>
                  <Link to="/manage-reservation">Change or cancel this reservation</Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/reserve">Start a new reservation</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function TimelineItem({
  icon: Icon,
  title,
  description,
  date,
  isDone,
  isActive,
}: {
  icon: typeof Clock;
  title: string;
  description: string;
  date?: string;
  isDone: boolean;
  isActive: boolean;
}) {
  return (
    <li className="relative flex gap-4 pb-8 last:pb-0">
      <div className="flex flex-col items-center">
        <div
          className={`
            flex h-8 w-8 shrink-0 items-center justify-center rounded-full border
            ${
              isDone
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground"
            }
            ${isActive ? "ring-2 ring-primary ring-offset-2" : ""}
          `}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div
          className={`mt-2 h-full w-px ${isDone ? "bg-primary" : "bg-border"} ${isActive ? "opacity-100" : "opacity-40"}`}
          aria-hidden
        />
      </div>
      <div className="flex-1 pt-0.5">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        {date && (
          <p className="mt-1 text-xs text-muted-foreground">
            {format(new Date(date), "d MMM yyyy, HH:mm")}
          </p>
        )}
      </div>
    </li>
  );
}
