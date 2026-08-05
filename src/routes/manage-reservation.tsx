import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { conditionLabels, formatYen } from "@/data/catalog";
import { cn } from "@/lib/utils";
import {
  cancelReservationRequest,
  findReservationRequest,
  methodLabels,
  timeSlots,
  updateReservationRequest,
  type ReservationRequest,
} from "@/lib/reservation-request";

export const Route = createFileRoute("/manage-reservation")({
  head: () => ({
    meta: [
      { title: "Change or cancel a reservation | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Enter your reference number to update your contact details, buyback method, preferred date and time, or cancel your reservation.",
      },
      { property: "og:title", content: "Change or cancel a reservation | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Look up your reference number to edit or cancel a buyback reservation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ManageReservationPage,
});

function ManageReservationPage() {
  const [reference, setReference] = useState("");
  const [request, setRequest] = useState<ReservationRequest | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [method, setMethod] = useState<ReservationRequest["method"]>("mail");
  const [timeSlot, setTimeSlot] = useState<string>(timeSlots[0]);
  const [preferredDate, setPreferredDate] = useState<Date | undefined>();

  function hydrate(found: ReservationRequest) {
    setRequest(found);
    setName(found.name);
    setEmail(found.email);
    setPhone(found.phone);
    setNotes(found.notes);
    setMethod(found.method);
    setTimeSlot(found.timeSlot);
    setPreferredDate(found.preferredDate ? new Date(found.preferredDate) : undefined);
  }

  const cancelled = request?.status === "cancelled";

  return (
    <>
      <PageHeader
        title="Change or cancel a reservation"
        lead="Enter the reference number from your confirmation to update the details or cancel."
        crumbs={[{ label: "Reservation" }]}
      />

      <div className="mx-auto max-w-3xl px-4 py-12">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const found = findReservationRequest(reference);
            if (!found) {
              setRequest(null);
              setNotFound(true);
              return;
            }
            setNotFound(false);
            hydrate(found);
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
          <Button type="submit">
            <Search className="mr-2 h-4 w-4" />
            Look up
          </Button>
        </form>

        {notFound && (
          <p className="mt-6 rounded-md border border-border p-4 text-sm text-muted-foreground">
            No reservation matches that reference in this browser. Reservations are stored
            locally on this demo site, so use the device you booked from.
          </p>
        )}

        {request && (
          <div className="mt-10">
            <div
              className={cn(
                "rounded-lg border border-border p-6",
                cancelled ? "bg-muted" : "bg-band",
              )}
            >
              <p className="text-sm font-bold">Reference {request.reference}</p>
              <p className="text-xs text-muted-foreground">
                {cancelled
                  ? "This reservation has been cancelled."
                  : `Currently booked as ${methodLabels[request.method]}`}
              </p>
            </div>

            <h2 className="mt-10 text-base font-bold">Reserved items</h2>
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

            {!cancelled && (
              <form
                className="mt-10 space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  const updated = updateReservationRequest(request.reference, {
                    name,
                    email,
                    phone,
                    notes,
                    method,
                    timeSlot,
                    preferredDate: preferredDate ? preferredDate.toISOString() : null,
                  });
                  if (!updated) {
                    toast.error("Could not update this reservation.");
                    return;
                  }
                  setRequest(updated);
                  toast.success("Reservation updated.");
                }}
              >
                <h2 className="text-base font-bold">Edit your request</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">Full name</Label>
                    <Input
                      id="edit-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-email">Email</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phone">Phone</Label>
                    <Input
                      id="edit-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-method">Buyback method</Label>
                    <Select
                      value={method}
                      onValueChange={(v) => setMethod(v as ReservationRequest["method"])}
                    >
                      <SelectTrigger id="edit-method">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mail">Mail-in with free kit</SelectItem>
                        <SelectItem value="store">Bring items to a store</SelectItem>
                        <SelectItem value="corporate">Corporate collection</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-date">Preferred date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          id="edit-date"
                          type="button"
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !preferredDate && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {preferredDate ? format(preferredDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={preferredDate}
                          onSelect={setPreferredDate}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-slot">Preferred time</Label>
                    <Select value={timeSlot} onValueChange={setTimeSlot}>
                      <SelectTrigger id="edit-slot">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-notes">Notes for the assessor</Label>
                  <Textarea
                    id="edit-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button type="submit">Save changes</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="destructive">
                        Cancel reservation
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel this reservation?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Reference {request.reference} will be cancelled and the quoted prices
                          released. You can always start a new reservation.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep reservation</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            const updated = cancelReservationRequest(request.reference);
                            if (updated) {
                              setRequest(updated);
                              toast.success("Reservation cancelled.");
                            }
                          }}
                        >
                          Cancel reservation
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </form>
            )}

            {cancelled && (
              <Button asChild className="mt-8">
                <Link to="/reserve">Start a new reservation</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
