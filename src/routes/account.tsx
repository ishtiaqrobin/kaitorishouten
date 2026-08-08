import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  Bell,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  CalendarClock,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  ssr: false,
  component: AccountLayout,
});

const navItems = [
  { to: "/account", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/account/profile", label: "Profile", icon: UserRound },
  { to: "/account/orders", label: "My orders", icon: Package },
  { to: "/account/reservations", label: "Reservations", icon: CalendarClock },
  { to: "/account/payments", label: "Payment history", icon: CreditCard },
  { to: "/account/notifications", label: "Notifications", icon: Bell },
  { to: "/account/settings", label: "Settings", icon: Settings },
] as const;

function AccountLayout() {
  const { user, ready, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (ready && !user) void navigate({ to: "/login", replace: true });
  }, [ready, user, navigate]);

  if (!ready || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-muted-foreground">
        Checking your session…
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        lead="Your buyback activity, payouts and account settings in one place."
        crumbs={[{ label: "My account" }]}
      />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-lg border border-border bg-card p-2">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                "exact" in item && item.exact
                  ? pathname === item.to
                  : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Button
              variant="ghost"
              className="mt-2 justify-start gap-2 text-muted-foreground"
              onClick={() => {
                signOut();
                toast.success("Signed out");
                void navigate({ to: "/login", replace: true });
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </nav>
        </aside>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </>
  );
}
