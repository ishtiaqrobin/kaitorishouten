import { demoAccounts } from "./demo-auth";
import type { Role } from "./roles";

export type AccessStatus = "active" | "invited" | "suspended";

export type ManagedUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: AccessStatus;
  /** ISO date the account was created or the invite was sent. */
  addedAt: string;
  invitedBy: string;
};

const KEY = "kaitori-user-access";

function seed(): ManagedUser[] {
  return demoAccounts.map((account) => ({
    id: account.email,
    email: account.email,
    name: account.name,
    role: account.role,
    status: "active" as const,
    addedAt: account.memberSince,
    invitedBy: "system",
  }));
}

let cache: ManagedUser[] | null = null;
const listeners = new Set<() => void>();

function read(): ManagedUser[] {
  if (cache) return cache;
  if (typeof window === "undefined") return (cache = seed());
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as ManagedUser[]) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}

function write(next: ManagedUser[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export const userAccessStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getSnapshot(): ManagedUser[] {
    return read();
  },
  getServerSnapshot(): ManagedUser[] {
    return seed();
  },
  invite(input: { email: string; name: string; role: Role; invitedBy: string }) {
    const email = input.email.trim().toLowerCase();
    const list = read();
    if (list.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false as const, error: "That email already has access." };
    }
    const user: ManagedUser = {
      id: `${email}-${Date.now()}`,
      email,
      name: input.name.trim() || email.split("@")[0] || email,
      role: input.role,
      status: "invited",
      addedAt: new Date().toISOString().slice(0, 10),
      invitedBy: input.invitedBy,
    };
    write([...list, user]);
    return { ok: true as const, user };
  },
  setRole(id: string, role: Role) {
    write(read().map((u) => (u.id === id ? { ...u, role } : u)));
  },
  setStatus(id: string, status: AccessStatus) {
    write(read().map((u) => (u.id === id ? { ...u, status } : u)));
  },
  remove(id: string) {
    write(read().filter((u) => u.id !== id));
  },
  reset() {
    write(seed());
  },
};
