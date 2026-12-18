import { env } from "@/config/env";

/**
 * Optional Cloudflare Turnstile verification.
 * If TURNSTILE_SECRET_KEY is not set this is a no-op (returns true) and the
 * honeypot + rate limit are the only protections. Set the key to enforce it.
 */
export async function verifyHumanToken(token: string | undefined, ip: string): Promise<boolean> {
  const secret = env.turnstileSecret;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const json = (await res.json()) as { success?: boolean };
    return !!json.success;
  } catch {
    return false;
  }
}
