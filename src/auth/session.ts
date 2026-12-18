/**
 * DEVELOPMENT session handling: an HMAC-signed, HttpOnly cookie holding only
 * the user id and expiry. The user record is re-read from the store on EVERY
 * request, so revoking access / changing grants takes effect immediately.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "@/config/env";

export const SESSION_COOKIE = "prodothon_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

const g = globalThis as unknown as { __prodothonEphemeralSecret?: string };

function secret(): string {
  if (env.devSessionSecret) return env.devSessionSecret;
  if (process.env.NODE_ENV === "production") throw new Error("DEV_SESSION_SECRET must be set.");
  // Development convenience: random per process (sessions reset on restart).
  g.__prodothonEphemeralSecret ??= randomBytes(32).toString("hex");
  return g.__prodothonEphemeralSecret;
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createSessionToken(userId: string, now = Date.now()): string {
  const payload = b64(JSON.stringify({ uid: userId, exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS }));
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { uid?: string; exp?: number };
    if (!uid || !exp || exp * 1000 < now) return null;
    return uid;
  } catch {
    return null;
  }
}
