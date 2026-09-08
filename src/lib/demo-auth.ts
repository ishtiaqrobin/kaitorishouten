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

/**
 * Directory of demo accounts for display only. Passwords are NOT here — they
 * live server-side in demo-accounts.server.ts and are checked by a server
 * function, so the browser can never see them or grant itself a role.
 */
export const demoAccounts: DemoUser[] = [
  {
    email: "customer@kaitori.jp",
    name: "Hana Sato",
    phone: "080-1234-5678",
    address: "2-1-14 Akabane, Kita-ku, Tokyo 115-0045",
    memberSince: "2023-04-18",
    tier: "Gold",
    role: "customer",
  },
  {
    email: "guest@kaitori.jp",
    name: "Kenji Mori",
    phone: "090-8765-4321",
    address: "1-12-7 Hyakunincho, Shinjuku-ku, Tokyo 169-0073",
    memberSince: "2025-11-02",
    tier: "Standard",
    role: "customer",
  },
  {
    email: "admin@kaitori.jp",
    name: "Riku Tanaka",
    phone: "03-1234-5678",
    address: "3-2-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005",
    memberSince: "2021-02-01",
    tier: "Platinum",
    role: "owner",
  },
  {
    email: "staff@kaitori.jp",
    name: "Aoi Nakamura",
    phone: "03-1234-5679",
    address: "3-2-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005",
    memberSince: "2024-06-10",
    tier: "Standard",
    role: "admin",
  },
];

const TOKEN_KEY = "kaitori-session-token";
const PROFILE_KEY = "kaitori-profile-cache";

/** The signed token is the only thing that proves who the visitor is. */
export function readToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.dispatchEvent(new Event("kaitori-auth-change"));
  } catch {
    /* ignore */
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem("kaitori-demo-session");
    window.dispatchEvent(new Event("kaitori-auth-change"));
  } catch {
    /* ignore */
  }
}

/**
 * Local copy of editable profile fields (name, phone, address). Role and email
 * always come back from the server, so edits here cannot change access.
 */
export type ProfileEdits = Partial<Pick<DemoUser, "name" | "phone" | "address">>;

export function readProfileEdits(): ProfileEdits {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as ProfileEdits) : {};
  } catch {
    return {};
  }
}

export function writeProfileEdits(edits: ProfileEdits) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(edits));
  } catch {
    /* ignore */
  }
}
