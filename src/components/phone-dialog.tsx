import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { stores } from "@/data/site";

export function PhoneDialog({ children }: { children: ReactNode }) {
  const counters = stores.filter((s) => s.id !== "mail-center");
  const mail = stores.find((s) => s.id === "mail-center") ?? null;

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-primary">Phone enquiries</DialogTitle>
          <DialogDescription>
            Tap a number to call the desk directly.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 sm:grid-cols-2">
          {counters.map((store) => (
            <a
              key={store.id}
              href={`tel:${store.phone.replace(/-/g, "")}`}
              className="rounded-md border border-border p-3 transition-colors hover:border-primary hover:bg-band"
            >
              <p className="text-xs text-muted-foreground">{store.name}</p>
              <p className="text-lg font-bold text-primary">{store.phone}</p>
            </a>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Store hours 10:20 - 19:20 (Mon-Fri, public holidays), 10:20 - 19:00 (Sat)
        </p>

        <div className="border-t border-border pt-4">
          {mail && (
            <a
              href={`tel:${mail.phone.replace(/-/g, "")}`}
              className="block rounded-md border border-border p-3 transition-colors hover:border-primary hover:bg-band"
            >
              <p className="text-xs text-muted-foreground">Mail-in line</p>
              <p className="text-lg font-bold text-primary">{mail.phone}</p>
            </a>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Mail-in hours 10:20 - 18:30 (Mon-Fri, public holidays). For cancellations and
            quantity changes please use the enquiry form.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
