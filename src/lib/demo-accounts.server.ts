import type { DemoUser } from "./demo-auth";

/**
 * Server-only account store. Passwords live here and are never bundled into
 * browser code, so a visitor cannot read them from the page source.
 * Set ADMIN_OWNER_PASSWORD / ADMIN_STAFF_PASSWORD to override the staff logins.
 */
type ServerAccount = DemoUser & { password: string; passwordEnv?: string };

const serverAccounts: ServerAccount[] = [
  {
    email: "customer@kaitori.jp",
    password: "demo1234",
    name: "Hana Sato",
    phone: "080-1234-5678",
    address: "2-1-14 Akabane, Kita-ku, Tokyo 115-0045",
    memberSince: "2023-04-18",
    tier: "Gold",
    role: "customer",
  },
  {
    email: "guest@kaitori.jp",
    password: "guest1234",
    name: "Kenji Mori",
    phone: "090-8765-4321",
    address: "1-12-7 Hyakunincho, Shinjuku-ku, Tokyo 169-0073",
    memberSince: "2025-11-02",
    tier: "Standard",
    role: "customer",
  },
  {
    email: "admin@kaitori.jp",
    password: "admin1234",
    passwordEnv: "ADMIN_OWNER_PASSWORD",
    name: "Riku Tanaka",
    phone: "03-1234-5678",
    address: "3-2-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005",
    memberSince: "2021-02-01",
    tier: "Platinum",
    role: "owner",
  },
  {
    email: "staff@kaitori.jp",
    password: "staff1234",
    passwordEnv: "ADMIN_STAFF_PASSWORD",
    name: "Aoi Nakamura",
    phone: "03-1234-5679",
    address: "3-2-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005",
    memberSince: "2024-06-10",
    tier: "Standard",
    role: "admin",
  },
];

export function findServerAccount(email: string, password: string): DemoUser | null {
  const normalized = email.trim().toLowerCase();
  const match = serverAccounts.find(
    (account) => account.email.toLowerCase() === normalized,
  );
  if (!match) return null;
  const expected =
    (match.passwordEnv ? process.env[match.passwordEnv] : undefined) || match.password;
  if (!expected || expected !== password) return null;
  const { password: _password, passwordEnv: _env, ...user } = match;
  return user;
}

export function findServerAccountByEmail(email: string): DemoUser | null {
  const normalized = email.trim().toLowerCase();
  const match = serverAccounts.find(
    (account) => account.email.toLowerCase() === normalized,
  );
  if (!match) return null;
  const { password: _password, passwordEnv: _env, ...user } = match;
  return user;
}
