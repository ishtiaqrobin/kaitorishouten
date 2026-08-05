import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon, Minus, Plus, Trash2 } from "lucide-react";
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
import { useReservation } from "@/components/reservation-context";
import { conditionLabels, formatYen, getProduct } from "@/data/catalog";
import { productImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import {
  makeReference,
  saveReservationRequest,
  timeSlots,
  type ReservationRequest,
} from "@/lib/reservation-request";


export const Route = createFileRoute("/reserve")({
  head: () => ({
    meta: [
      { title: "Reserve your buyback price | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Lock in today's quoted prices for seven days, then post your items with a free shipping kit or bring them to a Tokyo counter.",
      },
      { property: "og:title", content: "Reserve your buyback price | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Lock in today's quoted prices for seven days.",
      },
    ],
  }),
  component: ReservePage,
});

function ReservePage() {
  const { lines, total, count, setQuantity, remove, clear } = useReservation();
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <>
        <PageHeader title="Reservation received" crumbs={[{ label: "Reservation" }]} />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            This is a demo site, so nothing was really sent. On the live service you would now
            receive a confirmation email with your eKYC link and a prepaid shipping label.
          </p>
          <Button asChild className="mt-8">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Your reservation"
        lead="Quoted prices are held for seven days. Assessment is free and you can cancel any time."
        crumbs={[{ label: "Reservation" }]}
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_340px]">
        <div>
          {lines.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-12 text-center">
              <p className="text-sm text-muted-foreground">
                Your reservation is empty. Search a model or browse a category to add items.
              </p>
              <Button asChild className="mt-6">
                <Link to="/category/$group" params={{ group: "mobile" }}>
                  Browse phones
                </Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              {lines.map((line) => {
                const product = getProduct(line.productId);
                if (!product) return null;
                const lineTotal = product.prices[line.condition] * line.quantity;
                return (
                  <div
                    key={`${line.productId}-${line.condition}`}
                    className="flex flex-wrap items-center gap-4 border-b border-border p-4 last:border-0"
                  >
                    <img
                      src={productImage(product)}
                      alt={product.name}
                      loading="lazy"
                      width={640}
                      height={640}
                      className="h-16 w-16 rounded-md object-cover"
                    />
                    <div className="min-w-40 flex-1">
                      <Link
                        to="/product/$id"
                        params={{ id: product.id }}
                        className="text-sm font-semibold hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {conditionLabels[line.condition]}
                      </p>
                    </div>
                    <div className="flex items-center rounded-md border border-border">
                      <button
                        aria-label="Decrease quantity"
                        className="px-2 py-2 hover:text-primary"
                        onClick={() =>
                          setQuantity(line.productId, line.condition, line.quantity - 1)
                        }
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm">{line.quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        className="px-2 py-2 hover:text-primary"
                        onClick={() =>
                          setQuantity(line.productId, line.condition, line.quantity + 1)
                        }
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="w-24 text-right text-sm font-bold text-price">
                      {formatYen(lineTotal)}
                    </span>
                    <button
                      aria-label={`Remove ${product.name}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => remove(line.productId, line.condition)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {lines.length > 0 && (
            <button
              onClick={clear}
              className="mt-4 text-xs text-muted-foreground hover:text-destructive"
            >
              Clear reservation
            </button>
          )}

          <form
            className="mt-12 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (lines.length === 0) {
                toast.error("Add at least one item before submitting.");
                return;
              }
              setSubmitted(true);
            }}
          >
            <h2 className="text-base font-bold">Your details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required placeholder="Taro Yamada" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required placeholder="taro@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" required placeholder="090-1234-5678" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="method">Buyback method</Label>
                <Select defaultValue="mail">
                  <SelectTrigger id="method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mail">Mail-in with free kit</SelectItem>
                    <SelectItem value="store">Bring items to a store</SelectItem>
                    <SelectItem value="corporate">Corporate collection</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes for the assessor</Label>
              <Textarea
                id="notes"
                rows={4}
                placeholder="Anything we should know: accessories included, known faults, preferred collection date."
              />
            </div>
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              Submit reservation
            </Button>
            <p className="text-xs text-muted-foreground">
              Demo site. No data is transmitted or stored anywhere.
            </p>
          </form>
        </div>

        <aside className="h-fit rounded-lg border border-border bg-band p-6 lg:sticky lg:top-28">
          <h2 className="text-sm font-bold">Estimate summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Items</dt>
              <dd>{count}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>Free</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Assessment fee</dt>
              <dd>Free</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-sm font-bold">Estimated total</span>
            <span className="text-2xl font-black text-price">{formatYen(total)}</span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Final amount is confirmed after physical assessment. You may decline any item at that
            point and we return it free of charge.
          </p>
        </aside>
      </div>
    </>
  );
}
