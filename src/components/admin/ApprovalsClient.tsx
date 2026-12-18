"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError, fmtDateTime } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";
import { RESOURCES, getResource, type FieldDef } from "@/domain/resources";
import type { Submission } from "@/domain/types";
import { FieldInput, type RelationOption } from "./FieldInput";

const FILTERS = [
  ["pending", "Pending"],
  ["revision_requested", "Revision requested"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["all", "All"],
] as const;

type Mode = "view" | "edit" | "reject" | "revision" | "resubmit";

export function ApprovalsClient({ isAdmin, meId }: { isAdmin: boolean; meId: string }) {
  const toast = useToast();
  const [filter, setFilter] = useState<string>(isAdmin ? "pending" : "all");
  const [subs, setSubs] = useState<Submission[] | null>(null);
  const [error, setError] = useState("");
  const [sel, setSel] = useState<Submission | null>(null);
  const [relations, setRelations] = useState<Record<string, RelationOption[]>>({});
  const [mode, setMode] = useState<Mode>("view");
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await api<{ submissions: Submission[] }>(`/api/admin/submissions`);
      setSubs(r.submissions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load submissions.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: subs?.length ?? 0 };
    subs?.forEach((s) => (c[s.status] = (c[s.status] ?? 0) + 1));
    return c;
  }, [subs]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (subs ?? [])
      .filter((s) => filter === "all" || s.status === filter)
      .filter((s) => !n || `${s.title} ${s.resource} ${s.submittedBy.email}`.toLowerCase().includes(n));
  }, [subs, filter, q]);

  async function open(s: Submission) {
    setSel(s);
    setMode("view");
    setReason("");
    setErrors({});
    setValues({ ...(s.proposed ?? {}) });
    try {
      const l = await api<{ relations: Record<string, RelationOption[]> }>(`/api/admin/resources/${s.resource}`);
      setRelations(l.relations);
    } catch {
      setRelations({});
    }
  }
  const close = () => setSel(null);

  async function review(decision: "approve" | "reject" | "revision", edits?: Record<string, unknown>) {
    if (!sel) return;
    setBusy(true);
    setErrors({});
    try {
      await api(`/api/admin/submissions/${sel.id}`, { method: "POST", body: { decision, reason, edits } });
      toast.success(decision === "approve" ? "Approved and published." : decision === "reject" ? "Submission rejected." : "Revision requested.");
      setSel(null);
      load();
      // Refresh server-rendered counts in the sidebar.
      window.dispatchEvent(new Event("focus"));
    } catch (e) {
      if (e instanceof ApiError) setErrors(e.fieldErrors);
      toast.error(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  async function resubmit() {
    if (!sel) return;
    setBusy(true);
    setErrors({});
    try {
      await api(`/api/admin/submissions/${sel.id}`, { method: "PUT", body: { data: values } });
      toast.success("Resubmitted for approval.");
      setSel(null);
      load();
    } catch (e) {
      if (e instanceof ApiError) setErrors(e.fieldErrors);
      toast.error(e instanceof Error ? e.message : "Could not resubmit.");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!subs) return <Spinner label="Loading submissions" />;

  const def = sel ? getResource(sel.resource) : null;
  const fields: FieldDef[] = def?.fields ?? [];

  const show = (f: FieldDef, v: unknown) => {
    if (v === undefined || v === null || v === "") return <span className="muted">—</span>;
    if (f.type === "relation") return rel(f, v);
    if (f.type === "boolean") return v ? "Yes" : "No";
    if (f.type === "image" && typeof v === "string" && /^(\/|https?:)/.test(v) && !/\.pdf($|\?)/i.test(v)) {
      return (
        <span className="grid gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v} alt="" style={{ maxHeight: 90, width: "auto", maxWidth: "100%", objectFit: "contain", background: "var(--surface)" }} />
          <span className="text-xs break-all">{v}</span>
        </span>
      );
    }
    return String(v);
  };
  const rel = (f: FieldDef, v: unknown) => relations[f.relation ?? ""]?.find((o) => o.id === v)?.label ?? String(v);

  const changed = sel ? fields.filter((f) => JSON.stringify(sel.previous?.[f.name] ?? "") !== JSON.stringify(sel.proposed?.[f.name] ?? "")) : [];
  const unchanged = sel ? fields.filter((f) => !changed.includes(f)) : [];
  const canReview = isAdmin && sel?.status === "pending";
  const canResubmit = !!sel && sel.status === "revision_requested" && sel.submittedBy.id === meId && sel.action !== "delete";

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">{isAdmin ? "Approval inbox" : "My submissions"}</h1>
          <p className="muted max-w-2xl">
            {isAdmin
              ? "Every coordinator change lands here. Nothing a coordinator submits goes public until you approve it."
              : "Changes you submit appear here with their review status. Only the Main Administrator can approve and publish."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4 justify-between">
        <div role="tablist" aria-label="Filter by status" className="tabs">
          {FILTERS.map(([v, label]) => (
            <button key={v} role="tab" className="chip" aria-selected={filter === v} onClick={() => setFilter(v)}>
              {label} ({counts[v] ?? 0})
            </button>
          ))}
        </div>
        <div className="field">
          <label className="label" htmlFor="ap-q">Search</label>
          <input id="ap-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, module or person" />
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="panel p-8" role="status">
          <p className="h3">{filter === "pending" ? "Inbox zero — nothing is waiting for review." : "No submissions match."}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Submissions</caption>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Content</th>
                <th scope="col">Change</th>
                <th scope="col">Submitted by</th>
                <th scope="col">Submitted</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.title}</strong></td>
                  <td>{RESOURCES[s.resource]?.label ?? s.resource}</td>
                  <td className="capitalize">{s.action}</td>
                  <td>{s.submittedBy.name}<br /><span className="help">{s.submittedBy.email}</span></td>
                  <td className="whitespace-nowrap">{fmtDateTime(s.submittedAt)}</td>
                  <td><span className={`status ${s.status}`}>{s.status.replace("_", " ")}</span></td>
                  <td><button className="btn btn-sm" onClick={() => open(s)}>View<span className="sr-only"> {s.title}</span></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sel && def ? (
        <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sub-title" onKeyDown={(e) => e.key === "Escape" && close()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="grid gap-2">
                <p className="eyebrow">{def.label} · {sel.action}</p>
                <h2 id="sub-title" className="h3">{sel.title}</h2>
                <span className={`status ${sel.status} w-fit`}>{sel.status.replace("_", " ")}</span>
              </div>
              <button className="icon-btn" onClick={close} aria-label="Close">×</button>
            </div>

            <dl className="grid sm:grid-cols-2 gap-3 mb-6 text-sm">
              <div><dt className="eyebrow">Submitted by</dt><dd>{sel.submittedBy.name} ({sel.submittedBy.email})</dd></div>
              <div><dt className="eyebrow">Submitted</dt><dd>{fmtDateTime(sel.submittedAt)}</dd></div>
              <div><dt className="eyebrow">Assigned event</dt><dd>{sel.eventId ? relations.events?.find((o) => o.id === sel.eventId)?.label ?? sel.eventId : "Not event-specific"}</dd></div>
              {sel.reviewedBy ? <div><dt className="eyebrow">Reviewed by</dt><dd>{sel.reviewedBy.email} · {fmtDateTime(sel.reviewedAt)}</dd></div> : null}
            </dl>

            {sel.reviewNote ? (
              <p className="panel-solid p-3 mb-6 text-sm"><strong>Reviewer note:</strong> {sel.reviewNote}</p>
            ) : null}
            {sel.action === "delete" ? <p className="panel-solid p-3 mb-4 font-semibold">Deletion requested. Approving removes this item from the website.</p> : null}

            {mode === "edit" || mode === "resubmit" ? (
              <form className="grid gap-4 mb-6" onSubmit={(e) => { e.preventDefault(); mode === "edit" ? review("approve", values) : resubmit(); }} noValidate>
                <p className="help">{mode === "edit" ? "Amend the proposed content, then approve. Your edits are recorded in the activity log." : "Update the content using the reviewer’s note, then resubmit."}</p>
                {fields.map((f) => (
                  <FieldInput key={f.name} field={f} value={values[f.name]} error={errors[f.name]} relations={relations} idPrefix="ap" onChange={(v) => setValues((s) => ({ ...s, [f.name]: v }))} />
                ))}
                <div className="flex gap-3 flex-wrap">
                  <button className="btn btn-primary" disabled={busy} type="submit">{mode === "edit" ? "Approve with edits & publish" : "Resubmit for approval"}</button>
                  <button className="btn" type="button" onClick={() => setMode("view")}>Back</button>
                </div>
              </form>
            ) : (
              <>
                <h3 className="eyebrow mb-2">{sel.action === "delete" ? "Content to be removed" : "Previous vs proposed"}</h3>
                {sel.action === "delete" ? (
                  <div className="diff">
                    <div className="dh hidden sm:block">Field</div><div className="dh hidden sm:block">Current</div><div className="dh hidden sm:block">After</div>
                    {fields.filter((f) => sel.previous?.[f.name]).map((f) => (
                      <FieldRow key={f.name} label={f.label} before={show(f, sel.previous?.[f.name])} after={<span className="muted">(removed)</span>} />
                    ))}
                  </div>
                ) : (
                  <div className="diff">
                    <div className="dh hidden sm:block">Field</div><div className="dh hidden sm:block">Previous</div><div className="dh hidden sm:block">Proposed</div>
                    {changed.length === 0 ? <div style={{ gridColumn: "1 / -1" }} className="muted">No field differences.</div> : null}
                    {changed.map((f) => (
                      <FieldRow key={f.name} label={f.label} before={show(f, sel.previous?.[f.name])} after={show(f, sel.proposed?.[f.name])} changed />
                    ))}
                  </div>
                )}
                {unchanged.length > 0 && sel.action === "update" ? (
                  <details className="mt-3">
                    <summary className="cursor-pointer font-semibold text-sm">Unchanged fields ({unchanged.length})</summary>
                    <div className="diff mt-2">
                      {unchanged.map((f) => <FieldRow key={f.name} label={f.label} before={show(f, sel.previous?.[f.name])} after={show(f, sel.proposed?.[f.name])} />)}
                    </div>
                  </details>
                ) : null}

                <h3 className="eyebrow mt-6 mb-2">History</h3>
                <ol className="grid gap-1 text-sm">
                  {sel.history.map((h, i) => (
                    <li key={i}><strong className="capitalize">{h.event.replace("_", " ")}</strong> · {h.by} · {fmtDateTime(h.at)}{h.note ? ` — ${h.note}` : ""}</li>
                  ))}
                </ol>

                {mode === "reject" || mode === "revision" ? (
                  <form className="grid gap-3 mt-6" onSubmit={(e) => { e.preventDefault(); review(mode === "reject" ? "reject" : "revision"); }}>
                    <div className="field">
                      <label className="label" htmlFor="rv-reason">{mode === "reject" ? "Reason for rejection" : "What should be revised?"}<span aria-hidden="true"> *</span></label>
                      <textarea id="rv-reason" className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={!!errors.reason} autoFocus />
                      {errors.reason ? <p className="error-text" role="alert">{errors.reason}</p> : null}
                    </div>
                    <div className="flex gap-3">
                      <button className="btn btn-primary" disabled={busy || !reason.trim()} type="submit">{mode === "reject" ? "Reject submission" : "Send revision request"}</button>
                      <button className="btn" type="button" onClick={() => setMode("view")}>Back</button>
                    </div>
                  </form>
                ) : null}

                {mode === "view" ? (
                  <div className="flex flex-wrap gap-3 mt-8">
                    {canReview ? (
                      <>
                        <button className="btn btn-primary" disabled={busy} onClick={() => review("approve")}>Approve & publish</button>
                        {sel.action !== "delete" ? <button className="btn" onClick={() => setMode("edit")}>Edit before approving</button> : null}
                        <button className="btn" onClick={() => setMode("revision")}>Request revision</button>
                        <button className="btn" onClick={() => setMode("reject")}>Reject…</button>
                      </>
                    ) : null}
                    {canResubmit ? <button className="btn btn-primary" onClick={() => setMode("resubmit")}>Revise & resubmit</button> : null}
                    <button className="btn btn-ghost" onClick={close}>Close</button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FieldRow({ label, before, after, changed }: { label: string; before: React.ReactNode; after: React.ReactNode; changed?: boolean }) {
  return (
    <>
      <div className="dh">{label}</div>
      <div className={changed ? "old" : ""}><span className="sm:hidden help block">Previous</span>{before}</div>
      <div className={changed ? "new" : ""}><span className="sm:hidden help block">Proposed</span>{after}</div>
    </>
  );
}
