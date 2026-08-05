import { Link } from "@tanstack/react-router";
import { categoryGroups } from "@/data/catalog";
import { stores } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-band text-band-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-bold text-primary">KAITORI SHOUTEN</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Buying phones, electronics, cameras and whisky since 2009. Four Tokyo counters and
            nationwide mail-in service at the same Tokyo prices.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Categories</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {categoryGroups.map((group) => (
              <li key={group.slug}>
                <Link to="/category/$group" params={{ group: group.slug }} className="hover:text-primary">
                  {group.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Guides</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/flow/$method" params={{ method: "store" }} className="hover:text-primary">
                Store buyback
              </Link>
            </li>
            <li>
              <Link to="/flow/$method" params={{ method: "mail" }} className="hover:text-primary">
                Mail-in buyback
              </Link>
            </li>
            <li>
              <Link to="/flow/$method" params={{ method: "corporate" }} className="hover:text-primary">
                Corporate buyback
              </Link>
            </li>
            <li>
              <Link to="/help/$doc" params={{ doc: "identity-verification" }} className="hover:text-primary">
                Identity verification
              </Link>
            </li>
            <li>
              <Link to="/help/$doc" params={{ doc: "shipping-guide" }} className="hover:text-primary">
                Packing and shipping
              </Link>
            </li>
            <li>
              <Link to="/help/$doc" params={{ doc: "payment-guide" }} className="hover:text-primary">
                Payment and pricing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">Stores</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {stores.map((store) => (
              <li key={store.id}>
                <Link to="/shops/$id" params={{ id: store.id }} className="hover:text-primary">
                  {store.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            Second-hand dealer licence 305512006123 (Tokyo Metropolitan Public Safety Commission)
          </p>
          <div className="flex gap-4">
            <Link to="/company" className="hover:text-primary">
              Company
            </Link>
            <Link to="/terms" className="hover:text-primary">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-primary">
              Privacy
            </Link>
          </div>
        </div>
        <p className="pb-6 text-center text-xs text-muted-foreground">
          Demo site with fictional data. Not affiliated with any real business.
        </p>
      </div>
    </footer>
  );
}
