import { NextResponse } from "next/server";
import { getServices } from "@/services";
import { contactFormSchema } from "@/domain/schema";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { verifyHumanToken } from "@/lib/turnstile";
import { newId, nowIso } from "@/domain/util";
import type { Enquiry } from "@/domain/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    // A filled honeypot ("website") is reported as a generic success so bots learn nothing.
    if (fieldErrors.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: "Please check the form.", fieldErrors }, { status: 422 });
  }
  if (!(await verifyHumanToken(parsed.data.token, ip))) {
    return NextResponse.json({ error: "Spam check failed. Please try again." }, { status: 400 });
  }
  const { name, email, subject, message } = parsed.data;
  const doc: Enquiry = { id: newId("enq"), name, email, subject, message, createdAt: nowIso(), read: false };
  await getServices().store.insert("enquiries", doc);
  return NextResponse.json({ ok: true });
}
