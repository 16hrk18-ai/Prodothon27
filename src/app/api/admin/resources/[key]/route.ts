import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { buildListing } from "@/lib/adminListing";
import { applyChange } from "@/domain/workflow";

export const dynamic = "force-dynamic";
type Ctx = { params: { key: string } };

export const GET = authed<Ctx>(async (_req, actor, { params }) => buildListing(actor, params.key));

export const POST = authed<Ctx>(async (req, actor, { params }) => {
  const body = await readJson(req);
  const result = await applyChange(getServices().store, actor, params.key, {
    action: "create",
    data: body.data,
    status: body.status === "draft" ? "draft" : body.status === "published" ? "published" : undefined,
  });
  return result.mode === "applied"
    ? { mode: "applied", item: result.item }
    : { mode: "submitted", submissionId: result.submission.id };
});
