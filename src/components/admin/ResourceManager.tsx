"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";
import { FieldInput, type RelationOption } from "./FieldInput";
import type { FieldDef } from "@/domain/resources";

interface Listing {
  resource: { key: string; label: string; singular: string; description: string; fields: FieldDef[]; titleField: string; singleton?: boolean; adminOnly?: boolean; eventField?: string };
  items: (Record<string, unknown> & { id: string; status: string; _canEdit: boolean })[];
  canCreate: boolean;
  isAdmin: boolean;
  allowedEventIds: "all" | string[];
  relations: Record<string, RelationOption[]>;
}

type Values = Record<string, unknown>;

function blank(fields: FieldDef[], allowed: "all" | string[]): Values {
  const v: Values = {};
  for (const f of fields) v[f.name] = f.type === "boolean" ? false : "";
  const evField = fields.find((f) => f.type === "relation" && f.relation === "events");
  if (evField && allowed !== "all" && allowed.length === 1) v[evField.name] = allowed[0];
  return v;
}
function valuesOf(fields: FieldDef[], item: Record<string, unknown>): Values {
  const v: Values = {};
  for (const f of fields) v[f.name] = item[f.name] ?? (f.type === "boolean" ? false : "");
  return v;
}

export function ResourceManager({ resourceKey }: { resourceKey: string }) {
  const toast = useToast();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; values: Values; status: "published" | "draft" } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Listing["items"][number] | null>(null);
  const [q, setQ] = useState("");
  const firstRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const l = await api<Listing>(`/api/admin/resources/${resourceKey}`);
      setListing(l);
      return l;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load.");
      return null;
    }
  }, [resourceKey]);

  useEffect(() => {
    setListing(null);
    setEditing(null);
    load().then((l) => {
      if (l?.resource.singleton) {
        const item = l.items[0];
        setEditing({ id: "site", values: item ? valuesOf(l.resource.fields, item) : blank(l.resource.fields, "all"), status: "published" });
      }
    });
  }, [load, resourceKey]);

  useEffect(() => {
    if (editing && !listing?.resource.singleton) firstRef.current?.querySelector<HTMLElement>("input,select,textarea")?.focus();
  }, [editing, listing?.resource.singleton]);

  const def = listing?.resource;
  const rel = listing?.relations ?? {};
  const labelOf = (f: FieldDef, v: unknown) => {
    if (f.type === "relation") return rel[f.relation ?? ""]?.find((o) => o.id === v)?.label ?? "—";
    if (f.type === "boolean") return v ? "Yes" : "—";
    if (f.type === "image") return v ? "✓ file" : "—";
    return String(v ?? "") || "—";
  };

  const rows = useMemo(() => {
    if (!listing) return [];
    const n = q.trim().toLowerCase();
    return listing.items
      .filter((it) => !n || JSON.stringify(it).toLowerCase().includes(n))
      .sort((a, b) => String(a[listing.resource.titleField] ?? "").localeCompare(String(b[listing.resource.titleField] ?? "")));
  }, [listing, q]);

  async function save() {
    if (!listing || !editing) return;
    setSaving(true);
    setErrors({});
    try {
      const isNew = !editing.id;
      const url = isNew ? `/api/admin/resources/${resourceKey}` : `/api/admin/resources/${resourceKey}/${editing.id}`;
      const res = await api<{ mode: "applied" | "submitted" }>(url, {
        method: isNew ? "POST" : "PATCH",
        body: { data: editing.values, ...(listing.isAdmin && !listing.resource.singleton ? { status: editing.status } : {}) },
      });
      if (res.mode === "submitted") toast.success("Submitted for approval. It will go live once the Main Administrator approves it.");
      else toast.success(listing.resource.singleton ? "Settings saved." : editing.status === "draft" ? "Saved as draft (not public)." : "Saved and published.");
      const l = await load();
      if (listing.resource.singleton) {
        if (l?.items[0]) setEditing({ id: "site", values: valuesOf(l.resource.fields, l.items[0]), status: "published" });
      } else setEditing(null);
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fieldErrors);
        toast.error(e.message);
      } else toast.error("Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Listing["items"][number]) {
    try {
      const res = await api<{ mode: string }>(`/api/admin/resources/${resourceKey}/${item.id}`, { method: "DELETE" });
      toast.success(res.mode === "submitted" ? "Deletion submitted for approval." : "Deleted.");
      setConfirmDel(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete.");
      setConfirmDel(null);
    }
  }

  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!listing || !def) return <Spinner label="Loading module" />;

  const form = editing ? (
    <div ref={firstRef}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="grid gap-5"
        noValidate
      >
        <div className="grid gap-5 md:grid-cols-2">
          {def.fields.map((f) => (
            <div key={f.name} className={f.type === "textarea" || f.type === "image" ? "md:col-span-2" : ""}>
              <FieldInput
                field={f}
                value={editing.values[f.name]}
                error={errors[f.name]}
                relations={rel}
                allowedEventIds={listing.allowedEventIds}
                onChange={(v) => setEditing((s) => (s ? { ...s, values: { ...s.values, [f.name]: v } } : s))}
              />
            </div>
          ))}
        </div>
        {listing.isAdmin && !def.singleton ? (
          <div className="field max-w-xs">
            <label className="label" htmlFor="pub-status">Publication status</label>
            <select id="pub-status" className="select" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })}>
              <option value="published">Published (visible on the website)</option>
              <option value="draft">Draft (hidden)</option>
            </select>
          </div>
        ) : null}
        {!listing.isAdmin ? <p className="panel-solid p-3 text-sm font-semibold">Your changes are sent to the Main Administrator for approval. Nothing goes live until it is approved.</p> : null}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : listing.isAdmin ? (def.singleton ? "Save settings" : "Save") : "Submit for approval"}
          </button>
          {!def.singleton ? (
            <button className="btn" type="button" onClick={() => { setEditing(null); setErrors({}); }}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </div>
  ) : null;

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">{def.label}</h1>
          <p className="muted max-w-2xl">{def.description}</p>
        </div>
        {!def.singleton && listing.canCreate ? (
          <button className="btn btn-primary" onClick={() => { setErrors({}); setEditing({ id: null, values: blank(def.fields, listing.allowedEventIds), status: "published" }); }}>
            + New {def.singular}
          </button>
        ) : null}
      </div>

      {def.singleton ? (
        <div className="panel p-5 md:p-8">{form}</div>
      ) : (
        <>
          <div className="field max-w-sm">
            <label className="label" htmlFor="rm-q">Filter list</label>
            <input id="rm-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${def.label.toLowerCase()}`} />
          </div>
          {rows.length === 0 ? (
            <div className="panel p-8" role="status">
              <p className="h3">{listing.items.length === 0 ? `No ${def.label.toLowerCase()} yet` : "Nothing matches your filter"}</p>
              {listing.items.length === 0 && !listing.isAdmin && !listing.canCreate ? <p className="muted mt-2">You can edit items assigned to you once they exist.</p> : null}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <caption className="sr-only">{def.label}</caption>
                <thead>
                  <tr>
                    {def.fields.filter((f) => f.column).map((f) => <th key={f.name} scope="col">{f.label}</th>)}
                    <th scope="col">Status</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((it) => (
                    <tr key={it.id}>
                      {def.fields.filter((f) => f.column).map((f, i) => (
                        <td key={f.name}>
                          {i === 0 ? <strong>{labelOf(f, it[f.name])}</strong> : labelOf(f, it[f.name])}
                          {i === 0 && it.isPlaceholder ? <span className="badge-sample ml-2">Sample</span> : null}
                        </td>
                      ))}
                      <td><span className={`status ${it.status}`}>{it.status}</span></td>
                      <td className="whitespace-nowrap text-right">
                        {it._canEdit ? (
                          <>
                            <button className="btn btn-sm" onClick={() => { setErrors({}); setEditing({ id: it.id, values: valuesOf(def.fields, it), status: it.status === "draft" ? "draft" : "published" }); }}>
                              Edit<span className="sr-only"> {String(it[def.titleField] ?? "")}</span>
                            </button>{" "}
                            <button className="btn btn-sm btn-danger" onClick={() => setConfirmDel(it)}>
                              Delete<span className="sr-only"> {String(it[def.titleField] ?? "")}</span>
                            </button>
                          </>
                        ) : (
                          <span className="help">View only</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {editing && !def.singleton ? (
        <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="rm-title" onKeyDown={(e) => e.key === "Escape" && setEditing(null)}>
            <h2 id="rm-title" className="h3 mb-5">{editing.id ? `Edit ${def.singular}` : `New ${def.singular}`}</h2>
            {form}
          </div>
        </div>
      ) : null}

      {confirmDel ? (
        <div className="modal-back" style={{ justifyContent: "center", alignItems: "center" }}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="del-title" style={{ height: "auto", width: "min(480px, 92%)", borderLeftWidth: 1 }}>
            <h2 id="del-title" className="h3">Delete “{String(confirmDel[def.titleField] ?? "this item")}”?</h2>
            <p className="muted mt-2">{listing.isAdmin ? "This removes it from the website immediately." : "A deletion request will be sent to the Main Administrator for approval."}</p>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-primary" onClick={() => remove(confirmDel)} autoFocus>{listing.isAdmin ? "Delete" : "Request deletion"}</button>
              <button className="btn" onClick={() => setConfirmDel(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
