import { getServices } from "@/services";
import { authed } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import type { Submission } from "@/domain/types";

export const dynamic = "force-dynamic";

/** Main Administrator: every submission. Coordinators: only their own. */
export const GET = authed(async (req, actor) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const all = await getServices().store.list<Submission>("submissions");
  let rows = isMainAdmin(actor) ? all : all.filter((s) => s.submittedBy.id === actor.id);
  if (status && status !== "all") rows = rows.filter((s) => s.status === status);
  rows.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  return { submissions: rows };
});
