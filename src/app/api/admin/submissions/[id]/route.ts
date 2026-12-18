import { getServices } from "@/services";
import { authed, readJson } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { resubmit, reviewSubmission } from "@/domain/workflow";
import { ForbiddenError, NotFoundError, type ContentStatus, type Submission } from "@/domain/types";

export const dynamic = "force-dynamic";
type Ctx = { params: { id: string } };

export const GET = authed<Ctx>(async (_req, actor, { params }) => {
  const sub = await getServices().store.get<Submission>("submissions", params.id);
  if (!sub) throw new NotFoundError("Submission not found.");
  if (!isMainAdmin(actor) && sub.submittedBy.id !== actor.id) throw new ForbiddenError();
  return { submission: sub };
});

/** Main Administrator review: approve & publish / reject / request revision. */
export const POST = authed<Ctx>(async (req, actor, { params }) => {
  const body = await readJson(req);
  const decision = body.decision;
  if (decision !== "approve" && decision !== "reject" && decision !== "revision") {
    throw new ForbiddenError("Unknown decision.");
  }
  const submission = await reviewSubmission(getServices().store, actor, params.id, {
    decision,
    reason: typeof body.reason === "string" ? body.reason : undefined,
    edits: body.edits && typeof body.edits === "object" ? (body.edits as Record<string, unknown>) : undefined,
    status: (body.status === "draft" ? "draft" : undefined) as ContentStatus | undefined,
  });
  return { submission };
});

/** Author revises a submission after “request revision”. */
export const PUT = authed<Ctx>(async (req, actor, { params }) => {
  const body = await readJson(req);
  return { submission: await resubmit(getServices().store, actor, params.id, body.data) };
});
