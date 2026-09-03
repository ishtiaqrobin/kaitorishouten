import { Link } from "@tanstack/react-router";
import { Menu, Phone, ShoppingBag, ChevronDown, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categoryGroups } from "@/data/catalog";
import { flows } from "@/data/site";
import { useReservation } from "@/components/reservation-context";
import { PhoneDialog } from "@/components/phone-dialog";
import { NotificationBell } from "@/components/notification-center";
import { canAccessAdminConsole } from "@/lib/roles";
import { useAuth } from "@/components/auth-context";

const flowList = [flows.store, flows.mail, flows.corporate];

function AccountMenu() {
  const { user, signOut } = useAuth();

  if (!user) {
    return (
      <Link
        to="/login"
        className="hidden h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-primary sm:inline-flex"
        aria-label="Sign in"
      >
        <User className="h-5 w-5" />
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="hidden h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-primary sm:inline-flex"
          aria-label="Account menu"
        >
          <User className="h-5 w-5" />
          <span className="hidden md:inline">{user.name.split(" ")[0]}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
        {canAccessAdminConsole(user.role) && (
          <DropdownMenuItem asChild>
            <Link to={user.role === "owner" ? "/admin" : "/admin/orders"}>Admin console</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link to="/account">Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/account/orders">My orders</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/account/payments">Payment history</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/account/profile">Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => signOut()}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


export function SiteHeader() {
  const { count } = useReservation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link to="/" className="flex shrink-0 flex-col leading-none">
          <span className="text-xl font-bold tracking-tight text-primary">
            KAITORI SHOUTEN
          </span>
          <span className="text-[10px] tracking-[0.32em] text-muted-foreground">
            BUYBACK STORE
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary">
              Categories <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              {categoryGroups.map((group) => (
                <div key={group.slug}>
                  <DropdownMenuLabel className="text-primary">{group.name}</DropdownMenuLabel>
                  {group.subcategories.map((sub) => (
                    <DropdownMenuItem key={sub.slug} asChild>
                      <Link
                        to="/category/$group/$sub"
                        params={{ group: group.slug, sub: sub.slug }}
                      >
                        {sub.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </div>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary">
              Buyback flow <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {flowList.map((flow) => (
                <DropdownMenuItem key={flow.slug} asChild>
                  <Link to="/flow/$method" params={{ method: flow.slug }}>
                    {flow.title}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link to="/faq" className="rounded-md px-3 py-2 text-sm font-medium hover:text-primary">
            FAQ
          </Link>
          <Link to="/shops" className="rounded-md px-3 py-2 text-sm font-medium hover:text-primary">
            Stores
          </Link>
          <Link to="/news" className="rounded-md px-3 py-2 text-sm font-medium hover:text-primary">
            News
          </Link>
          <Link
            to="/contact"
            className="rounded-md px-3 py-2 text-sm font-medium hover:text-primary"
          >
            Contact
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-4">
          <Link
            to="/reserve"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-primary"
            aria-label="Reservation"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {count}
            </span>
          </Link>
          <PhoneDialog>
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:text-primary"
              aria-label="Phone enquiries"
            >
              <Phone className="h-5 w-5" />
            </button>
          </PhoneDialog>
          <NotificationBell />
          <AccountMenu />


          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetTitle className="px-4 pt-4 text-primary">Menu</SheetTitle>
              <div className="space-y-6 p-4" onClick={() => setMobileOpen(false)}>
                {categoryGroups.map((group) => (
                  <div key={group.slug}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.name}
                    </p>
                    <div className="flex flex-col">
                      {group.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          to="/category/$group/$sub"
                          params={{ group: group.slug, sub: sub.slug }}
                          className="border-b border-border py-2 text-sm"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Buyback flow
                  </p>
                  <div className="flex flex-col">
                    {flowList.map((flow) => (
                      <Link
                        key={flow.slug}
                        to="/flow/$method"
                        params={{ method: flow.slug }}
                        className="border-b border-border py-2 text-sm"
                      >
                        {flow.title}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col">
                  <Link to="/faq" className="border-b border-border py-2 text-sm">
                    FAQ
                  </Link>
                  <Link to="/shops" className="border-b border-border py-2 text-sm">
                    Stores
                  </Link>
                  <Link to="/news" className="border-b border-border py-2 text-sm">
                    News
                  </Link>
                  <Link to="/contact" className="border-b border-border py-2 text-sm">
                    Contact
                  </Link>
                  <Link to="/reserve" className="border-b border-border py-2 text-sm">
                    My reservation
                  </Link>
                  <Link to="/account" className="border-b border-border py-2 text-sm">
                    My account
                  </Link>
                  <Link to="/login" className="border-b border-border py-2 text-sm">
                    Sign in
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
