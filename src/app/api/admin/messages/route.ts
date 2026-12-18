import { NextResponse } from "next/server";
import { getServices } from "@/services";
import { authed } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { ForbiddenError, type Enquiry, type Subscriber } from "@/domain/types";

export const dynamic = "force-dynamic";

/** Spreadsheet formula injection guard for CSV exports. */
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = authed(async (req, actor) => {
  if (!isMainAdmin(actor)) throw new ForbiddenError("Only the Main Administrator can view enquiries and subscribers.");
  const { store } = getServices();
  const url = new URL(req.url);
  const enquiries = (await store.list<Enquiry>("enquiries")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const subscribers = (await store.list<Subscriber>("subscribers")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (url.searchParams.get("format") === "csv") {
    const kind = url.searchParams.get("kind");
    const csv =
      kind === "enquiries"
        ? ["name,email,subject,message,received", ...enquiries.map((e) => [e.name, e.email, e.subject, e.message, e.createdAt].map(cell).join(","))].join("\n")
        : ["email,subscribed", ...subscribers.map((s) => [s.email, s.createdAt].map(cell).join(","))].join("\n");
    return new NextResponse(csv, {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${kind === "enquiries" ? "enquiries" : "subscribers"}.csv"` },
    });
  }
  return { enquiries, subscribers };
});
