import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { deleteCoordinator, updateCoordinator } from "@/domain/users";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

export const PATCH = authed<Ctx>(async (req, actor, { params }) => {
  const body = await readJson(req);
  const user = await updateCoordinator(getServices().store, actor, params.id, {
    name: typeof body.name === "string" ? body.name : undefined,
    active: typeof body.active === "boolean" ? body.active : undefined,
    grants: body.grants,
  });
  return { user };
});

export const DELETE = authed<Ctx>(async (_req, actor, { params }) => {
  await deleteCoordinator(getServices().store, actor, params.id);
  return { ok: true };
});
