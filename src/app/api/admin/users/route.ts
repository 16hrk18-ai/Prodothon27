import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { createCoordinator } from "@/domain/users";
import { canManageUsers } from "@/domain/permissions";
import { ForbiddenError, type UserRecord } from "@/domain/types";

export const dynamic = "force-dynamic";

export const GET = authed(async (_req, actor) => {
  if (!canManageUsers(actor)) throw new ForbiddenError("Only the Main Administrator can manage users.");
  const users = await getServices().store.list<UserRecord>("users");
  return { users: users.sort((a, b) => a.role.localeCompare(b.role) || a.email.localeCompare(b.email)) };
});

export const POST = authed(async (req, actor) => {
  const body = await readJson(req);
  const user = await createCoordinator(getServices().store, actor, {
    email: String(body.email ?? ""),
    name: String(body.name ?? ""),
    grants: body.grants,
  });
  return { user };
});
