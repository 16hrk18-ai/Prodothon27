import { NextResponse } from "next/server";
import { getServices } from "@/services";
import { newsletterSchema } from "@/domain/schema";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { verifyHumanToken } from "@/lib/turnstile";
import { newId, nowIso } from "@/domain/util";
import type { Subscriber } from "@/domain/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`news:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Enter a valid email address." }, { status: 422 });
  }
  if (!(await verifyHumanToken(parsed.data.token, ip))) {
    return NextResponse.json({ error: "Spam check failed. Please try again." }, { status: 400 });
  }
  const email = parsed.data.email.toLowerCase();
  const { store } = getServices();
  const exists = (await store.list<Subscriber>("subscribers")).some((s) => s.email === email);
  if (!exists) await store.insert("subscribers", { id: newId("sub"), email, createdAt: nowIso() } satisfies Subscriber);
  // Same response either way: does not reveal who is already subscribed.
  return NextResponse.json({ ok: true });
}
