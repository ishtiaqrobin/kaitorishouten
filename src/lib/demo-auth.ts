import type { Role } from "./roles";

export type DemoUser = {
  email: string;
  name: string;
  phone: string;
  address: string;
  memberSince: string;
  tier: "Standard" | "Gold" | "Platinum";
  role: Role;
};

export type DemoAccount = DemoUser & { password: string };

/**
 * Demo-only credentials. This is a front-end prototype: no real authentication,
 * no server, no secure storage. Do not use this pattern for real accounts.
 */
export const demoAccounts: DemoAccount[] = [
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
    name: "Aoi Nakamura",
    phone: "03-1234-5679",
    address: "3-2-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005",
    memberSince: "2024-06-10",
    tier: "Standard",
    role: "admin",
  },
];

const KEY = "kaitori-demo-session";

export function signInDemo(email: string, password: string): DemoUser | null {
  const match = demoAccounts.find(
    (account) =>
      account.email.toLowerCase() === email.trim().toLowerCase() &&
      account.password === password,
  );
  if (!match) return null;
  const { password: _password, ...user } = match;
  writeSession(user);
  return user;
}

export function writeSession(user: DemoUser) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("kaitori-auth-change"));
  } catch {
    /* ignore */
  }
}

export function readSession(): DemoUser | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

export function signOutDemo() {
  try {
    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event("kaitori-auth-change"));
  } catch {
    /* ignore */
  }
}
