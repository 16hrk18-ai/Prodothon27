import { getServices } from "@/services";
import { authed } from "@/auth/guard";
import { canViewActivity } from "@/domain/permissions";
import { ForbiddenError, type ActivityEntry } from "@/domain/types";

export const dynamic = "force-dynamic";

/** Read-only. Only the Main Administrator can view the log; nothing can edit it via the API. */
export const GET = authed(async (req, actor) => {
  if (!canViewActivity(actor)) throw new ForbiddenError("Only the Main Administrator can view the activity log.");
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const user = url.searchParams.get("user") ?? "";
  const action = url.searchParams.get("action") ?? "";
  const resource = url.searchParams.get("resource") ?? "";
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 200) || 200, 1000);

  const all = await getServices().store.list<ActivityEntry>("activity");
  const filtered = all
    .filter((a) => (!user || a.userEmail === user) && (!action || a.action === action) && (!resource || a.resource === resource))
    .filter((a) => !q || JSON.stringify([a.userEmail, a.action, a.resource, a.itemLabel, a.note, a.status]).toLowerCase().includes(q))
    .sort((a, b) => b.at.localeCompare(a.at));
  return {
    total: filtered.length,
    entries: filtered.slice(0, limit),
    users: Array.from(new Set(all.map((a) => a.userEmail))).sort(),
    actions: Array.from(new Set(all.map((a) => a.action))).sort(),
  };
});
