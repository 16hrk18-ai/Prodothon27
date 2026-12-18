/**
 * Draft → submit → review → publish workflow.
 *
 * RULES (enforced here, server-side, regardless of adapter):
 *  - Only the Main Administrator writes directly to live content.
 *  - Every coordinator change becomes a pending Submission. It NEVER touches
 *    live content until the Main Administrator approves it.
 *  - Every action is appended to the activity log.
 */
import { getResource, type ResourceDef } from "./resources";
import { validateData } from "./schema";
import { canProposeChange, eventIdOf, isMainAdmin } from "./permissions";
import { diffFields, newId, nowIso, uniqueSlug } from "./util";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  type Actor,
  type ActivityEntry,
  type ContentItem,
  type ContentStatus,
  type Doc,
  type ResourceKey,
  type Submission,
  type SubmissionAction,
} from "./types";
import type { DataStore } from "@/services/store";

/* ───────────────────────── activity log ───────────────────────── */

export interface ActivityInput {
  action: string;
  resource?: string;
  itemId?: string;
  itemLabel?: string;
  previous?: unknown;
  next?: unknown;
  status?: string;
  note?: string;
}

export async function logActivity(
  store: DataStore,
  actor: Pick<Actor, "id" | "email" | "name">,
  entry: ActivityInput
): Promise<void> {
  const doc: ActivityEntry = {
    id: newId("act"),
    at: nowIso(),
    userId: actor.id,
    userEmail: actor.email,
    userName: actor.name,
    ...entry,
  };
  await store.insert("activity", doc);
}

/* ───────────────────────── helpers ───────────────────────── */

function requireDef(key: string): ResourceDef {
  const def = getResource(key);
  if (!def) throw new NotFoundError(`Unknown module “${key}”.`);
  return def;
}

/** Only the editable fields of an item (drops id/status/timestamps). */
export function pickFields(def: ResourceDef, item: Record<string, unknown> | null): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!item) return out;
  for (const f of def.fields) if (item[f.name] !== undefined) out[f.name] = item[f.name];
  return out;
}

function titleOf(def: ResourceDef, data: Record<string, unknown> | null): string {
  const v = data?.[def.titleField];
  return typeof v === "string" && v ? v : `Untitled ${def.singular}`;
}

function actorRef(a: Actor) {
  return { id: a.id, email: a.email, name: a.name };
}

async function withSlug(store: DataStore, def: ResourceDef, data: Record<string, unknown>, existingId?: string) {
  if (!def.slugFrom) return data;
  const all = await store.list(def.key);
  const taken = new Set(all.filter((d) => d.id !== existingId).map((d) => String(d.slug ?? "")));
  return { ...data, slug: uniqueSlug(String(data[def.slugFrom] ?? "item"), taken) };
}

async function assertDeletable(store: DataStore, key: ResourceKey, id: string) {
  if (key === "categories") {
    const inUse = (await store.list("events")).some((e) => e.categoryId === id);
    if (inUse) throw new ConflictError("This category is used by events. Reassign those events first.");
  }
}

/* ───────────────────────── apply live content ───────────────────────── */

async function applyCreate(store: DataStore, def: ResourceDef, data: Record<string, unknown>, status: ContentStatus, createdBy: string) {
  const withSlugData = await withSlug(store, def, data);
  const now = nowIso();
  const item: ContentItem = {
    id: def.singleton ? "site" : newId(def.key.slice(0, 3)),
    ...withSlugData,
    status,
    createdAt: now,
    updatedAt: now,
    createdBy,
  };
  return store.insert(def.key, item);
}

async function applyUpdate(store: DataStore, def: ResourceDef, id: string, data: Record<string, unknown>, status?: ContentStatus) {
  const patch: Record<string, unknown> = { ...data, updatedAt: nowIso() };
  if (status) patch.status = status;
  const updated = await store.update(def.key, id, patch);
  if (!updated) throw new NotFoundError("That item no longer exists.");
  return updated;
}

/* ───────────────────────── change entry point ───────────────────────── */

export interface ChangeInput {
  action: SubmissionAction;
  itemId?: string | null;
  data?: unknown;
  /** Main Administrator only. Coordinators cannot choose publication state. */
  status?: ContentStatus;
}

export type ChangeResult =
  | { mode: "applied"; item: Doc | null }
  | { mode: "submitted"; submission: Submission };

/**
 * Main Administrator → applied immediately (and logged).
 * Coordinator → stored as a pending Submission (live content untouched).
 * Anyone else / out of scope → ForbiddenError.
 */
export async function applyChange(store: DataStore, actor: Actor, key: string, input: ChangeInput): Promise<ChangeResult> {
  if (!actor.active) throw new ForbiddenError("Your access has been revoked.");
  const def = requireDef(key);
  const action = input.action;
  const itemId = def.singleton ? "site" : input.itemId ?? null;

  if (def.singleton && action !== "update") throw new ValidationError("Settings can only be updated.");
  if (action !== "create" && !itemId) throw new ValidationError("Missing item id.");

  const previousDoc = itemId ? await store.get(def.key, itemId) : null;
  if (action !== "create" && !previousDoc) {
    if (!(def.singleton && isMainAdmin(actor))) throw new NotFoundError("That item no longer exists.");
  }

  let proposed: Record<string, unknown> | null = null;
  if (action !== "delete") {
    const base = action === "update" ? pickFields(def, previousDoc) : {};
    const incoming = (input.data && typeof input.data === "object" ? input.data : {}) as Record<string, unknown>;
    const v = validateData(def, { ...base, ...incoming });
    if (!v.ok) throw new ValidationError("Please fix the highlighted fields.", v.errors);
    proposed = v.data;
  }
  const previous = previousDoc ? pickFields(def, previousDoc) : null;

  if (!canProposeChange(actor, def.key, action, previous, proposed, itemId)) {
    throw new ForbiddenError("You are not authorised to change this content.");
  }

  /* ── Main Administrator: apply directly ── */
  if (isMainAdmin(actor)) {
    const status: ContentStatus | undefined = input.status === "draft" || input.status === "published" ? input.status : undefined;
    if (action === "create") {
      const item = await applyCreate(store, def, proposed!, status ?? "published", actor.id);
      await logActivity(store, actor, {
        action: "create",
        resource: def.key,
        itemId: item.id,
        itemLabel: titleOf(def, proposed),
        next: proposed,
        status: String(item.status),
      });
      return { mode: "applied", item };
    }
    if (action === "update") {
      let item: Doc;
      if (!previousDoc && def.singleton) {
        item = await applyCreate(store, def, proposed!, "published", actor.id);
      } else {
        item = await applyUpdate(store, def, itemId!, proposed!, status);
      }
      await logActivity(store, actor, {
        action: "update",
        resource: def.key,
        itemId: item.id,
        itemLabel: titleOf(def, proposed),
        previous: diffFields(previous, proposed).map((d) => ({ field: d.field, value: d.before })),
        next: diffFields(previous, proposed).map((d) => ({ field: d.field, value: d.after })),
        status: String(item.status),
      });
      return { mode: "applied", item };
    }
    // delete
    await assertDeletable(store, def.key, itemId!);
    await store.remove(def.key, itemId!);
    await logActivity(store, actor, {
      action: "delete",
      resource: def.key,
      itemId: itemId!,
      itemLabel: titleOf(def, previous),
      previous,
    });
    return { mode: "applied", item: null };
  }

  /* ── Coordinator: create a pending submission ── */
  const now = nowIso();
  const submission: Submission = {
    id: newId("sub"),
    resource: def.key,
    action,
    itemId,
    title: titleOf(def, action === "delete" ? previous : proposed),
    eventId: eventIdOf(def, action === "delete" ? previous : proposed ?? previous, itemId),
    previous,
    baseUpdatedAt: previousDoc ? String(previousDoc.updatedAt ?? "") : undefined,
    proposed,
    status: "pending",
    submittedBy: actorRef(actor),
    submittedAt: now,
    history: [{ at: now, by: actor.email, event: "submitted" }],
  };
  await store.insert("submissions", submission);
  await logActivity(store, actor, {
    action: "submit",
    resource: def.key,
    itemId: itemId ?? submission.id,
    itemLabel: submission.title,
    previous,
    next: proposed,
    status: "pending",
    note: `${action} submitted for approval`,
  });
  return { mode: "submitted", submission };
}

/* ───────────────────────── review ───────────────────────── */

export interface ReviewInput {
  decision: "approve" | "reject" | "revision";
  reason?: string;
  /** Main Administrator may amend the proposed content before approving. */
  edits?: Record<string, unknown>;
  status?: ContentStatus;
}

export async function reviewSubmission(store: DataStore, actor: Actor, id: string, input: ReviewInput): Promise<Submission> {
  if (!isMainAdmin(actor)) throw new ForbiddenError("Only the Main Administrator can review submissions.");
  const sub = await store.get<Submission>("submissions", id);
  if (!sub) throw new NotFoundError("Submission not found.");
  if (sub.status !== "pending") throw new ConflictError("This submission has already been reviewed.");
  const def = requireDef(sub.resource);
  const now = nowIso();
  const reviewer = actorRef(actor);

  if (input.decision !== "approve") {
    const reason = (input.reason ?? "").trim();
    if (!reason) throw new ValidationError(input.decision === "reject" ? "A rejection reason is required." : "Please say what should be revised.", { reason: "Required" });
    const status = input.decision === "reject" ? "rejected" : "revision_requested";
    const event = input.decision === "reject" ? "rejected" : "revision_requested";
    const updated = await store.update<Submission>("submissions", id, {
      status,
      reviewedBy: reviewer,
      reviewedAt: now,
      reviewNote: reason,
      history: [...sub.history, { at: now, by: actor.email, event, note: reason }],
    });
    await logActivity(store, actor, {
      action: input.decision === "reject" ? "reject" : "request_revision",
      resource: sub.resource,
      itemId: sub.itemId ?? sub.id,
      itemLabel: sub.title,
      note: reason,
      status: "not published",
    });
    return updated!;
  }

  /* approve */
  let proposed = sub.proposed;
  if (sub.action !== "delete") {
    if (input.edits) {
      const { status: _ignored, ...editFields } = input.edits as Record<string, unknown>;
      void _ignored;
      const v = validateData(def, { ...(proposed ?? {}), ...editFields });
      if (!v.ok) throw new ValidationError("Please fix the highlighted fields.", v.errors);
      proposed = v.data;
    }
  }
  const publishStatus: ContentStatus = input.status === "draft" ? "draft" : "published";
  let itemId = sub.itemId;
  let note: string | undefined;

  if (sub.action === "create") {
    const item = await applyCreate(store, def, proposed!, publishStatus, sub.submittedBy.id);
    itemId = item.id;
  } else if (sub.action === "update") {
    const current = await store.get(def.key, sub.itemId!);
    if (!current) throw new ConflictError("The item was deleted after this change was submitted. Reject this submission.");
    if (sub.baseUpdatedAt && current.updatedAt !== sub.baseUpdatedAt) note = "Item was edited after this was submitted; proposed fields were applied over the newer version.";
    await applyUpdate(store, def, sub.itemId!, proposed!, input.status);
  } else {
    await assertDeletable(store, def.key, sub.itemId!);
    await store.remove(def.key, sub.itemId!);
  }

  const updated = await store.update<Submission>("submissions", id, {
    status: "approved",
    itemId,
    proposed,
    reviewedBy: reviewer,
    reviewedAt: now,
    reviewNote: note,
    history: [...sub.history, { at: now, by: actor.email, event: "approved", note }],
  });
  await logActivity(store, actor, {
    action: "approve",
    resource: sub.resource,
    itemId: itemId ?? sub.id,
    itemLabel: sub.title,
    previous: sub.previous,
    next: proposed,
    status: sub.action === "delete" ? "removed" : publishStatus,
    note: `Approved ${sub.action} by ${sub.submittedBy.email}${note ? ` — ${note}` : ""}`,
  });
  return updated!;
}

/* ───────────────────────── author resubmits after “request revision” ───────────────────────── */

export async function resubmit(store: DataStore, actor: Actor, id: string, data: unknown): Promise<Submission> {
  if (!actor.active) throw new ForbiddenError("Your access has been revoked.");
  const sub = await store.get<Submission>("submissions", id);
  if (!sub) throw new NotFoundError("Submission not found.");
  if (sub.submittedBy.id !== actor.id) throw new ForbiddenError("You can only revise your own submissions.");
  if (sub.status !== "revision_requested") throw new ConflictError("This submission is not awaiting revision.");
  const def = requireDef(sub.resource);

  let proposed = sub.proposed;
  if (sub.action !== "delete") {
    const incoming = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
    const v = validateData(def, { ...(sub.proposed ?? {}), ...incoming });
    if (!v.ok) throw new ValidationError("Please fix the highlighted fields.", v.errors);
    proposed = v.data;
  }
  if (!canProposeChange(actor, def.key, sub.action, sub.previous, proposed, sub.itemId)) {
    throw new ForbiddenError("You are no longer authorised to change this content.");
  }
  const now = nowIso();
  const updated = await store.update<Submission>("submissions", id, {
    proposed,
    title: titleOf(def, sub.action === "delete" ? sub.previous : proposed),
    status: "pending",
    history: [...sub.history, { at: now, by: actor.email, event: "resubmitted" }],
  });
  await logActivity(store, actor, {
    action: "resubmit",
    resource: sub.resource,
    itemId: sub.itemId ?? sub.id,
    itemLabel: sub.title,
    next: proposed,
    status: "pending",
  });
  return updated!;
}
