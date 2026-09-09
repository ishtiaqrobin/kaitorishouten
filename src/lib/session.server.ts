import type { Role } from "./roles";

/** Shared server-side verification of the signed demo session token. */
function fromBase64url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function signingKey() {
  const secret = process.env["AUTH_SESSION_SECRET"];
  if (!secret) throw new Error("Sign-in is not configured");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export type SessionClaims = { email: string; role: Role; exp: number };

export async function readSessionClaims(token: string): Promise<SessionClaims | null> {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const valid = await crypto.subtle.verify(
    "HMAC",
    await signingKey(),
    fromBase64url(signature),
    new TextEncoder().encode(payload),
  );
  if (!valid) return null;
  try {
    const claims = JSON.parse(
      new TextDecoder().decode(fromBase64url(payload)),
    ) as SessionClaims;
    if (!claims.exp || claims.exp < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

/** Throws unless the token proves the caller is the signed-in owner. */
export async function requireOwner(token: string): Promise<SessionClaims> {
  const claims = await readSessionClaims(token);
  if (!claims) throw new Error("Your session has expired. Please sign in again.");
  const { findServerAccountByEmail } = await import("./demo-accounts.server");
  const user = findServerAccountByEmail(claims.email);
  if (!user || user.role !== claims.role || user.role !== "owner") {
    throw new Error("Owner access required");
  }
  return claims;
}
