import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DemoUser } from "./demo-auth";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function base64url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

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

/** Signed, expiring session token. The role lives inside the signature. */
async function issueToken(email: string, role: string) {
  const payload = base64url(
    new TextEncoder().encode(
      JSON.stringify({ email, role, exp: Date.now() + SESSION_TTL_MS }),
    ),
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    await signingKey(),
    new TextEncoder().encode(payload),
  );
  return `${payload}.${base64url(new Uint8Array(signature))}`;
}

async function readToken(token: string) {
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
    const claims = JSON.parse(new TextDecoder().decode(fromBase64url(payload))) as {
      email: string;
      role: string;
      exp: number;
    };
    if (!claims.exp || claims.exp < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

export type SessionResult = { user: DemoUser; token: string } | null;

/** Verify credentials on the server and hand back a signed session token. */
export const signInServer = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        email: z.string().trim().toLowerCase().max(200),
        password: z.string().max(200),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<SessionResult> => {
    const { findServerAccount } = await import("./demo-accounts.server");
    const user = findServerAccount(data.email, data.password);
    if (!user) return null;
    return { user, token: await issueToken(user.email, user.role) };
  });

/**
 * Re-check a stored session token. The browser cannot forge a role because the
 * user record is rebuilt on the server from the signed email.
 */
export const verifySessionServer = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ token: z.string().max(4000) }).parse(data),
  )
  .handler(async ({ data }): Promise<DemoUser | null> => {
    const claims = await readToken(data.token);
    if (!claims) return null;
    const { findServerAccountByEmail } = await import("./demo-accounts.server");
    const user = findServerAccountByEmail(claims.email);
    if (!user || user.role !== claims.role) return null;
    return user;
  });
