"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, fmtDateTime } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";
import type { Grant, UserRecord } from "@/domain/types";
import { GrantEditor, grantSummary, type EventOption } from "./GrantEditor";

type Mode = "users" | "permissions";

export function UsersClient({ mode }: { mode: Mode }) {
  const toast = useToast();
  const [users, setUsers] = useState<UserRecord[] | null>(null);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; grants: Grant[] }>({ name: "", email: "", grants: [] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, Grant[]>>({});
  const [busy, setBusy] = useState<string>("");
  const [confirmDel, setConfirmDel] = useState<UserRecord | null>(null);

  const load = useCallback(async () => {
    try {
      const [u, l] = await Promise.all([
        api<{ users: UserRecord[] }>("/api/admin/users"),
        api<{ items: { id: string; name: string }[] }>("/api/admin/resources/events"),
      ]);
      setUsers(u.users);
      setEvents(l.items.map((e) => ({ id: e.id, label: e.name })));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load users.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy("create");
    setErrors({});
    try {
      await api("/api/admin/users", { method: "POST", body: form });
      toast.success(`${form.email} is now authorised.`);
      setForm({ name: "", email: "", grants: [] });
      setAdding(false);
      load();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors);
      toast.error(err instanceof Error ? err.message : "Could not create user.");
    } finally {
      setBusy("");
    }
  }

  async function patch(u: UserRecord, body: Record<string, unknown>, msg: string) {
    setBusy(u.id);
    try {
      await api(`/api/admin/users/${u.id}`, { method: "PATCH", body });
      toast.success(msg);
      setDrafts((d) => {
        const { [u.id]: _drop, ...rest } = d;
        void _drop;
        return rest;
      });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusy("");
    }
  }

  async function del(u: UserRecord) {
    try {
      await api(`/api/admin/users/${u.id}`, { method: "DELETE" });
      toast.success(`${u.email} removed.`);
      setConfirmDel(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!users) return <Spinner label="Loading users" />;

  const coords = users.filter((u) => u.role === "coordinator");
  const mains = users.filter((u) => u.role === "main_admin");

  return (
    <div className="grid gap-8">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">{mode === "users" ? "Admin users" : "Permissions"}</h1>
          <p className="muted max-w-2xl">
            {mode === "users"
              ? "Only email addresses listed here can sign in. Each coordinator has an individual account — no shared logins and no public registration."
              : "Give each coordinator one or more responsibilities. A coordinator limited to specific events cannot change any other event. Changes apply immediately."}
          </p>
        </div>
        {mode === "users" ? <button className="btn btn-primary" onClick={() => setAdding((v) => !v)} aria-expanded={adding}>+ Authorise coordinator</button> : null}
      </div>

      {mode === "users" && adding ? (
        <form onSubmit={create} className="panel p-5 md:p-8 grid gap-5" noValidate aria-label="Authorise a coordinator">
          <h2 className="h3">Authorise a new coordinator</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="field">
              <label className="label" htmlFor="nu-name">Full name *</label>
              <input id="nu-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} required />
              {errors.name ? <p className="error-text" role="alert">{errors.name}</p> : null}
            </div>
            <div className="field">
              <label className="label" htmlFor="nu-email">Email address *</label>
              <input id="nu-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} required />
              {errors.email ? <p className="error-text" role="alert">{errors.email}</p> : null}
            </div>
          </div>
          <GrantEditor idPrefix="nu" value={form.grants} onChange={(grants) => setForm({ ...form, grants })} events={events} />
          <div className="flex gap-3">
            <button className="btn btn-primary" disabled={busy === "create"} type="submit">{busy === "create" ? "Saving…" : "Authorise"}</button>
            <button className="btn" type="button" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </form>
      ) : null}

      <section aria-labelledby="mains" className="grid gap-3">
        <h2 id="mains" className="eyebrow">Main Administrator</h2>
        {mains.map((u) => (
          <div key={u.id} className="panel p-4 flex flex-wrap justify-between gap-2">
            <div><strong>{u.name}</strong><br /><span className="help">{u.email}</span></div>
            <p className="help">Full access · last sign-in {fmtDateTime(u.lastLoginAt)}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="coords" className="grid gap-4">
        <h2 id="coords" className="eyebrow">Coordinators ({coords.length})</h2>
        {coords.length === 0 ? <div className="panel p-6"><p className="h3">No coordinators yet.</p></div> : null}
        {coords.map((u) => {
          const draft = drafts[u.id];
          return (
            <article key={u.id} className="panel p-5 grid gap-4" aria-label={u.name}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="grid gap-1">
                  <h3 className="h3">{u.name}</h3>
                  <p className="help">{u.email} · last sign-in {fmtDateTime(u.lastLoginAt)}</p>
                </div>
                <span className={`status ${u.active ? "published" : "rejected"}`}>{u.active ? "Active" : "Revoked"}</span>
              </div>
              <p className="text-sm"><strong>Access:</strong> {grantSummary(u.grants, events)}</p>

              {mode === "users" ? (
                <div className="flex flex-wrap gap-2">
                  {u.active ? (
                    <button className="btn btn-sm" disabled={busy === u.id} onClick={() => patch(u, { active: false }, `Access revoked for ${u.email}.`)}>Revoke access</button>
                  ) : (
                    <button className="btn btn-sm" disabled={busy === u.id} onClick={() => patch(u, { active: true }, `Access restored for ${u.email}.`)}>Restore access</button>
                  )}
                  <button className="btn btn-sm btn-danger" onClick={() => setConfirmDel(u)}>Delete</button>
                </div>
              ) : (
                <details open={!!draft} onToggle={(e) => { if ((e.target as HTMLDetailsElement).open && !draft) setDrafts((d) => ({ ...d, [u.id]: u.grants })); }}>
                  <summary className="cursor-pointer font-semibold">Edit permissions</summary>
                  <div className="grid gap-4 mt-4">
                    <GrantEditor idPrefix={`g-${u.id}`} value={draft ?? u.grants} onChange={(g) => setDrafts((d) => ({ ...d, [u.id]: g }))} events={events} />
                    <div className="flex gap-3">
                      <button className="btn btn-primary btn-sm" disabled={busy === u.id || !draft} onClick={() => patch(u, { grants: draft }, `Permissions updated for ${u.email}.`)}>Save permissions</button>
                      {draft ? <button className="btn btn-sm" onClick={() => setDrafts((d) => { const { [u.id]: _x, ...rest } = d; void _x; return rest; })}>Discard changes</button> : null}
                    </div>
                  </div>
                </details>
              )}
            </article>
          );
        })}
      </section>

      {confirmDel ? (
        <div className="modal-back" style={{ justifyContent: "center", alignItems: "center" }}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="du-title" style={{ height: "auto", width: "min(480px, 92%)", borderLeftWidth: 1 }}>
            <h2 id="du-title" className="h3">Delete {confirmDel.email}?</h2>
            <p className="muted mt-2">They will lose access immediately. Their past activity stays in the log.</p>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-primary" autoFocus onClick={() => del(confirmDel)}>Delete user</button>
              <button className="btn" onClick={() => setConfirmDel(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
