import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  BarChart3,
  CalendarClock,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Tags,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/auth-context";
import { cn } from "@/lib/utils";
import {
  canAccessAdminConsole,
  canAccessAdminPath,
  landingPathFor,
  roleLabels,
} from "@/lib/roles";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminLayout,
});

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/banners", label: "Banners", icon: ImageIcon },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/reservations", label: "Reservations", icon: CalendarClock },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/users", label: "Users & roles", icon: ShieldCheck },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function AdminLayout() {
  const { user, ready, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const allowed = canAccessAdminPath(user?.role, pathname);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      void navigate({ to: "/login", replace: true });
      return;
    }
    if (!canAccessAdminConsole(user.role)) {
      void navigate({ to: "/account", replace: true });
      return;
    }
    if (!allowed) void navigate({ to: landingPathFor(user.role), replace: true });
  }, [ready, user, allowed, navigate]);

  if (!ready || !user || !canAccessAdminConsole(user.role) || !allowed) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm text-muted-foreground">
        Checking admin access…
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="h-fit rounded-lg border border-border bg-card p-3">
        <div className="mb-3 px-2">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Admin console</p>
          <p className="mt-1 text-sm font-semibold">{user.name}</p>
          <Badge variant="secondary" className="mt-1">
            {roleLabels[user.role]}
          </Badge>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems
            .filter((item) => canAccessAdminPath(user.role, item.to))
            .map((item) => {
            const active =
              "exact" in item && item.exact ? pathname === item.to : pathname.startsWith(item.to);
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
  );
}
