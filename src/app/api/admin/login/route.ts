import { NextResponse } from "next/server";
import { getServices } from "@/services";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/auth/session";
import { assertSameOrigin, errorResponse, readJson } from "@/auth/guard";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { env } from "@/config/env";
import { logActivity } from "@/domain/workflow";
import { nowIso } from "@/domain/util";
import { ValidationError, type UserRecord } from "@/domain/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const ip = clientIp(req);
    if (!rateLimit(`login:${ip}`, 10, 10 * 60_000)) {
      return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
    }
    const body = await readJson(req);
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) throw new ValidationError("Enter your email and password.");

    const { auth, store } = getServices();
    const result = await auth.signIn(email, password);
    // Same message whether the email is unauthorised, revoked or the password is wrong.
    if (!result) return NextResponse.json({ error: "Those details are not authorised for dashboard access." }, { status: 401 });

    const user = (await store.get<UserRecord>("users", result.userId))!;
    await store.update("users", user.id, { lastLoginAt: nowIso() });
    await logActivity(store, user, { action: "login", resource: "session", itemLabel: user.email });

    const res = NextResponse.json({ ok: true, name: user.name, role: user.role });
    res.cookies.set(SESSION_COOKIE, createSessionToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: env.secureCookies,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return res;
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("DEV_AUTH_PASSWORD")) {
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
    return errorResponse(e);
  }
}
