import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/auth/session";
import { assertSameOrigin, errorResponse } from "@/auth/guard";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  } catch (e) {
    return errorResponse(e);
  }
}
