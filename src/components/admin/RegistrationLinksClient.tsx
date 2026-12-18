"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";

interface Row {
  id: string;
  kind: "events" | "workshops";
  name: string;
  url: string;
  canEdit: boolean;
  isPlaceholder: boolean;
}

export function RegistrationLinksClient() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const load = useCallback(async () => {
    const out: Row[] = [];
    for (const kind of ["events", "workshops"] as const) {
      try {
        const l = await api<{ items: Record<string, unknown>[]; isAdmin: boolean }>(`/api/admin/resources/${kind}`);
        setIsAdmin(l.isAdmin);
        for (const it of l.items) {
          out.push({
            id: String(it.id),
            kind,
            name: String(it[kind === "events" ? "name" : "title"] ?? ""),
            url: String(it.registrationUrl ?? ""),
            canEdit: !!it._canEdit,
            isPlaceholder: /PLACEHOLDER/i.test(String(it.registrationUrl ?? "")),
          });
        }
      } catch {
        /* no access to this module */
      }
    }
    setRows(out);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function save(r: Row) {
    const key = `${r.kind}:${r.id}`;
    setBusy(key);
    setErrs((e) => ({ ...e, [key]: "" }));
    try {
      const res = await api<{ mode: string }>(`/api/admin/resources/${r.kind}/${r.id}`, { method: "PATCH", body: { data: { registrationUrl: draft[key] ?? r.url } } });
      toast.success(res.mode === "submitted" ? "Link change submitted for approval." : "Registration link updated.");
      setDraft((d) => { const { [key]: _x, ...rest } = d; void _x; return rest; });
      load();
    } catch (e) {
      const msg = e instanceof ApiError ? e.fieldErrors.registrationUrl ?? e.message : "Could not save.";
      setErrs((x) => ({ ...x, [key]: msg }));
      toast.error(msg);
    } finally {
      setBusy("");
    }
  }

  if (!rows) return <Spinner label="Loading links" />;

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">Registration links</h1>
          <p className="muted max-w-2xl">Each event and workshop has its own Google Docs/Forms registration link. Paste the official URL here. There is no internal registration or payment system.</p>
        </div>
      </div>
      {!isAdmin ? <p className="panel-solid p-3 text-sm font-semibold">Link changes are sent to the Main Administrator for approval.</p> : null}
      {rows.length === 0 ? (
        <div className="panel p-8"><p className="h3">No events or workshops available to you.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Registration links</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Type</th><th scope="col" style={{ minWidth: 320 }}>Registration URL</th><th scope="col"><span className="sr-only">Save</span></th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const key = `${r.kind}:${r.id}`;
                const val = draft[key] ?? r.url;
                return (
                  <tr key={key}>
                    <td><strong>{r.name}</strong>{r.isPlaceholder ? <span className="badge-sample ml-2">Placeholder link</span> : null}</td>
                    <td className="capitalize">{r.kind === "events" ? "Event" : "Workshop"}</td>
                    <td>
                      <label className="sr-only" htmlFor={`rl-${key}`}>Registration URL for {r.name}</label>
                      <input id={`rl-${key}`} className="input" value={val} disabled={!r.canEdit} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} aria-invalid={!!errs[key]} placeholder="https://docs.google.com/forms/…" />
                      {errs[key] ? <p className="error-text" role="alert">{errs[key]}</p> : null}
                    </td>
                    <td className="whitespace-nowrap">
                      {r.canEdit ? <button className="btn btn-sm btn-primary" disabled={busy === key || draft[key] === undefined || draft[key] === r.url} onClick={() => save(r)}>{isAdmin ? "Save" : "Submit"}</button> : <span className="help">View only</span>}
                      {/^https?:\/\//.test(r.url) ? <> <a className="btn btn-sm btn-ghost" href={r.url} target="_blank" rel="noopener noreferrer">Test ↗<span className="sr-only"> (opens in a new tab)</span></a></> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
