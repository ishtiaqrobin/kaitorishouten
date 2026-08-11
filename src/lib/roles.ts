export type Role = "owner" | "admin" | "customer";

export const roleLabels: Record<Role, string> = {
  owner: "Owner",
  admin: "Staff admin",
  customer: "Customer",
};

/** Admin console paths, in sidebar order, with the roles allowed to open them. */
export const adminRoutePermissions = [
  { path: "/admin", roles: ["owner"] },
  { path: "/admin/products", roles: ["owner"] },
  { path: "/admin/categories", roles: ["owner"] },
  { path: "/admin/banners", roles: ["owner"] },
  { path: "/admin/orders", roles: ["owner", "admin"] },
  { path: "/admin/reservations", roles: ["owner", "admin"] },
  { path: "/admin/customers", roles: ["owner", "admin"] },
  { path: "/admin/reports", roles: ["owner"] },
  { path: "/admin/users", roles: ["owner"] },
  { path: "/admin/settings", roles: ["owner"] },

] as const satisfies ReadonlyArray<{ path: string; roles: readonly Role[] }>;

export type AdminPath = (typeof adminRoutePermissions)[number]["path"];

export function canAccessAdminConsole(role: Role | undefined | null) {
  return role === "owner" || role === "admin";
}

/** Only the owner may open the console root/dashboard. */
export function canAccessAdminPath(role: Role | undefined | null, pathname: string) {
  if (!role) return false;
  const match = [...adminRoutePermissions]
    .filter((entry) => pathname === entry.path || pathname.startsWith(`${entry.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
  if (!match) return role === "owner";
  return (match.roles as readonly Role[]).includes(role);
}

/** Where a user should land after signing in, or when bounced off a forbidden route. */
export function landingPathFor(role: Role | undefined | null): string {
  if (role === "owner") return "/admin";
  if (role === "admin") return "/admin/orders";
  return "/account";
}
