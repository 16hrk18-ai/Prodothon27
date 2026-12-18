import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { applyChange } from "@/domain/workflow";

export const dynamic = "force-dynamic";
type Ctx = { params: { key: string; id: string } };

function shape(result: Awaited<ReturnType<typeof applyChange>>) {
  return result.mode === "applied"
    ? { mode: "applied", item: result.item }
    : { mode: "submitted", submissionId: result.submission.id };
}

export const PATCH = authed<Ctx>(async (req, actor, { params }) => {
  const body = await readJson(req);
  return shape(
    await applyChange(getServices().store, actor, params.key, {
      action: "update",
      itemId: params.id,
      data: body.data,
      status: body.status === "draft" ? "draft" : body.status === "published" ? "published" : undefined,
    })
  );
});

export const DELETE = authed<Ctx>(async (_req, actor, { params }) =>
  shape(await applyChange(getServices().store, actor, params.key, { action: "delete", itemId: params.id }))
);
