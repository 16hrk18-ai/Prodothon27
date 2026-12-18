"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { api, fmtDateTime } from "@/lib/adminClient";
import { Spinner } from "@/design-system/ui";
import type { ActivityEntry } from "@/domain/types";

interface Result {
  total: number;
  entries: ActivityEntry[];
  users: string[];
  actions: string[];
}

export function ActivityClient() {
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [user, setUser] = useState("");
  const [action, setAction] = useState("");
  const [resource, setResource] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (user) p.set("user", user);
    if (action) p.set("action", action);
    if (resource) p.set("resource", resource);
    try {
      setData(await api<Result>(`/api/admin/activity?${p}`));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load activity.");
    }
  }, [q, user, action, resource]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!data) return <Spinner label="Loading activity" />;

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">Activity log</h1>
          <p className="muted max-w-2xl">A read-only record of who did what, what changed and whether it was published. Entries cannot be edited or deleted.</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <div className="field">
          <label className="label" htmlFor="al-q">Search</label>
          <input id="al-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Person, item, note…" />
        </div>
        <div className="field">
          <label className="label" htmlFor="al-u">User</label>
          <select id="al-u" className="select" value={user} onChange={(e) => setUser(e.target.value)}>
            <option value="">Everyone</option>
            {data.users.map((u) => <option key={u}>{u}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="al-a">Action</label>
          <select id="al-a" className="select" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">All actions</option>
            {data.actions.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="al-r">Content type</label>
          <input id="al-r" className="input" value={resource} onChange={(e) => setResource(e.target.value)} placeholder="e.g. events" />
        </div>
      </div>
      <p className="help" role="status" aria-live="polite">{data.total} {data.total === 1 ? "entry" : "entries"}{data.total > data.entries.length ? ` (showing latest ${data.entries.length})` : ""}</p>
      {data.entries.length === 0 ? (
        <div className="panel p-8"><p className="h3">No activity matches.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Activity log</caption>
            <thead>
              <tr><th scope="col">When</th><th scope="col">User</th><th scope="col">Action</th><th scope="col">Content</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Details</span></th></tr>
            </thead>
            <tbody>
              {data.entries.map((a) => (
                <Fragment key={a.id}>
                  <tr>
                    <td className="whitespace-nowrap">{fmtDateTime(a.at)}</td>
                    <td>{a.userEmail}</td>
                    <td><span className="tag">{a.action}</span></td>
                    <td>{a.resource ? <span className="muted">{a.resource}: </span> : null}<strong>{a.itemLabel}</strong>{a.note ? <><br /><span className="help">{a.note}</span></> : null}</td>
                    <td>{a.status ? <span className={`status ${a.status.replace(" ", "_")}`}>{a.status}</span> : "—"}</td>
                    <td>
                      {a.previous !== undefined || a.next !== undefined ? (
                        <button className="btn btn-sm btn-ghost" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>
                          {open === a.id ? "Hide" : "Details"}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                  {open === a.id ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="diff">
                          <div className="dh">Previous value</div><div className="dh">New value</div>
                          <div className="old" style={{ gridColumn: "auto" }}><pre className="whitespace-pre-wrap text-xs">{JSON.stringify(a.previous ?? null, null, 2)}</pre></div>
                          <div className="new"><pre className="whitespace-pre-wrap text-xs">{JSON.stringify(a.next ?? null, null, 2)}</pre></div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
