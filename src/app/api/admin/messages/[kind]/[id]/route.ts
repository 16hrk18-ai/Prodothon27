import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { logActivity } from "@/domain/workflow";
import { ForbiddenError, NotFoundError } from "@/domain/types";

export const dynamic = "force-dynamic";
type Ctx = { params: { kind: string; id: string } };

function collection(kind: string) {
  if (kind === "enquiries" || kind === "subscribers") return kind;
  throw new NotFoundError("Unknown message type.");
}

export const PATCH = authed<Ctx>(async (req, actor, { params }) => {
  if (!isMainAdmin(actor)) throw new ForbiddenError();
  const col = collection(params.kind);
  if (col !== "enquiries") throw new ForbiddenError();
  const body = await readJson(req);
  const updated = await getServices().store.update("enquiries", params.id, { read: body.read !== false });
  if (!updated) throw new NotFoundError();
  return { ok: true };
});

export const DELETE = authed<Ctx>(async (_req, actor, { params }) => {
  if (!isMainAdmin(actor)) throw new ForbiddenError();
  const col = collection(params.kind);
  const { store } = getServices();
  const ok = await store.remove(col, params.id);
  if (!ok) throw new NotFoundError();
  await logActivity(store, actor, { action: "delete", resource: col, itemId: params.id });
  return { ok: true };
});
