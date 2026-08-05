import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { stores } from "@/data/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & enquiries | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Ask about a price, book a corporate collection or check on a parcel. Phone lines and an enquiry form for private and business sellers.",
      },
      { property: "og:title", content: "Contact & enquiries | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Phone lines and an enquiry form for private and business sellers.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <>
      <PageHeader
        title="Contact us"
        lead="Questions about prices, parcels or corporate collections are all welcome."
        crumbs={[{ label: "Contact" }]}
      />
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_300px]">
        <div>
          {sent ? (
            <div className="rounded-lg border border-border p-10 text-center">
              <h2 className="text-base font-bold">Thanks, your enquiry is noted</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                This is a demo site, so nothing was sent. On the live service we reply within one
                business day.
              </p>
            </div>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                setSent(true);
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="c-name">Full name</Label>
                  <Input id="c-name" required placeholder="Taro Yamada" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-company">Company (optional)</Label>
                  <Input id="c-company" placeholder="Example Co., Ltd." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-email">Email</Label>
                  <Input id="c-email" type="email" required placeholder="taro@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-topic">Topic</Label>
                  <Select defaultValue="price">
                    <SelectTrigger id="c-topic">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="price">Price enquiry</SelectItem>
                      <SelectItem value="parcel">My parcel or payment</SelectItem>
                      <SelectItem value="corporate">Corporate buyback</SelectItem>
                      <SelectItem value="other">Something else</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-message">Message</Label>
                <Textarea id="c-message" rows={6} required placeholder="How can we help?" />
              </div>
              <Button type="submit" size="lg">
                Send enquiry
              </Button>
              <p className="text-xs text-muted-foreground">
                Demo site. No data is transmitted or stored anywhere.
              </p>
            </form>
          )}
        </div>

        <aside className="h-fit space-y-4 rounded-lg border border-border bg-band p-6">
          <p className="text-sm font-bold">Call a store directly</p>
          {stores.map((store) => (
            <div key={store.id} className="text-sm">
              <p className="text-muted-foreground">{store.name}</p>
              <a href={`tel:${store.phone}`} className="font-bold text-primary hover:underline">
                {store.phone}
              </a>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Lines open 10:20 - 19:20 on weekdays and public holidays.
          </p>
        </aside>
      </div>
    </>
  );
}
