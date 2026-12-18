"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";
import type { FieldDef } from "@/domain/resources";

type Item = Record<string, unknown> & { id: string; status: string; _canEdit: boolean };
interface Listing {
  resource: { key: string; label: string; singular: string; fields: FieldDef[]; titleField: string };
  items: Item[];
  canCreate: boolean;
  isAdmin: boolean;
}
type Mode = { mode: "applied" | "submitted" };

const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];

async function uploadFile(file: File): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`“${file.name}” is not a PNG, JPG, WebP, GIF or SVG image.`);
  if (file.size > MAX_BYTES) throw new Error(`“${file.name}” is larger than 5 MB.`);
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd, credentials: "same-origin" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(String(json.error ?? "Upload failed."), res.status);
  return String(json.url);
}

const prettyName = (n: string) =>
  n.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase()) || "Gallery image";

/** The editable field values of an item (what the resource form would send), so a PATCH never blanks other fields. */
function valuesOf(fields: FieldDef[], item: Item): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  for (const f of fields) v[f.name] = item[f.name] ?? (f.type === "boolean" ? false : "");
  return v;
}

export function MediaManager({ canGallery, canEvents, canWorkshops }: { canGallery: boolean; canEvents: boolean; canWorkshops: boolean }) {
  const toast = useToast();
  const [tab, setTab] = useState<"gallery" | "events">(canGallery ? "gallery" : "events");
  const [gallery, setGallery] = useState<Listing | null>(null);
  const [events, setEvents] = useState<Listing | null>(null);
  const [workshops, setWorkshops] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Item | null>(null);
  const [editCap, setEditCap] = useState<{ id: string; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [g, e, w] = await Promise.allSettled([
      canGallery ? api<Listing>("/api/admin/resources/gallery") : Promise.reject(),
      canEvents ? api<Listing>("/api/admin/resources/events") : Promise.reject(),
      canWorkshops ? api<Listing>("/api/admin/resources/workshops") : Promise.reject(),
    ]);
    setGallery(g.status === "fulfilled" ? g.value : null);
    setEvents(e.status === "fulfilled" ? e.value : null);
    setWorkshops(w.status === "fulfilled" ? w.value : null);
    setLoading(false);
  }, [canGallery, canEvents, canWorkshops]);

  useEffect(() => {
    load();
  }, [load]);

  const galleryItems = useMemo(
    () => [...(gallery?.items ?? [])].sort((a, b) => Number(a.order ?? 9999) - Number(b.order ?? 9999) || String(a.createdAt).localeCompare(String(b.createdAt))),
    [gallery]
  );

  const report = (results: Mode[], what: string) => {
    const submitted = results.filter((r) => r.mode === "submitted").length;
    if (submitted) toast.success(`${what} submitted for approval — it goes live once the Main Administrator approves it.`);
    else toast.success(`${what} saved.`);
  };

  /* ───── Gallery ───── */
  async function addImages(files: FileList | File[]) {
    if (!gallery) return;
    const list = Array.from(files);
    if (!list.length) return;
    setBusy("Uploading…");
    let nextOrder = Math.max(0, ...galleryItems.map((g) => Number(g.order ?? 0))) + 1;
    const results: Mode[] = [];
    const failed: string[] = [];
    for (const f of list) {
      try {
        const url = await uploadFile(f);
        results.push(
          await api<Mode>("/api/admin/resources/gallery", {
            method: "POST",
            body: { data: { image: url, caption: prettyName(f.name), editionId: "", order: nextOrder++, isPlaceholder: false }, status: "published" },
          })
        );
      } catch (e) {
        failed.push(e instanceof Error ? e.message : `Could not add ${f.name}.`);
      }
    }
    setBusy("");
    if (results.length) report(results, `${results.length} ${results.length === 1 ? "image" : "images"}`);
    failed.forEach((m) => toast.error(m));
    if (fileRef.current) fileRef.current.value = "";
    load();
  }

  async function patch(resource: string, item: Item, fields: FieldDef[], change: Record<string, unknown>) {
    return api<Mode>(`/api/admin/resources/${resource}/${item.id}`, { method: "PATCH", body: { data: { ...valuesOf(fields, item), ...change } } });
  }

  async function saveCaption(item: Item, text: string) {
    if (!gallery) return;
    setBusy("Saving…");
    try {
      report([await patch("gallery", item, gallery.resource.fields, { caption: text })], "Caption");
      setEditCap(null);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.fieldErrors.caption || e.message : "Could not save the caption.");
    } finally {
      setBusy("");
    }
  }

  async function replaceGalleryImage(item: Item, file: File) {
    if (!gallery) return;
    setBusy("Uploading…");
    try {
      const url = await uploadFile(file);
      report([await patch("gallery", item, gallery.resource.fields, { image: url })], "Image");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not replace the image.");
    } finally {
      setBusy("");
    }
  }

  async function move(item: Item, dir: -1 | 1) {
    if (!gallery) return;
    const idx = galleryItems.findIndex((g) => g.id === item.id);
    const other = galleryItems[idx + dir];
    if (!other) return;
    const a = Number(item.order ?? idx + 1);
    const b = Number(other.order ?? idx + dir + 1);
    setBusy("Reordering…");
    try {
      const results: Mode[] = [];
      if (a !== b) {
        // swap the two order values
        results.push(await patch("gallery", item, gallery.resource.fields, { order: b }));
        if (other._canEdit) results.push(await patch("gallery", other, gallery.resource.fields, { order: a }));
      } else {
        // tie: step just past the neighbour
        results.push(await patch("gallery", item, gallery.resource.fields, { order: b + dir * 0.5 }));
      }
      report(results, "Order");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not reorder.");
    } finally {
      setBusy("");
    }
  }

  async function removeGallery(item: Item) {
    try {
      const res = await api<Mode>(`/api/admin/resources/gallery/${item.id}`, { method: "DELETE" });
      toast.success(res.mode === "submitted" ? "Deletion submitted for approval." : "Image deleted.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete.");
    }
    setConfirmDel(null);
    load();
  }

  /* ───── Event / workshop images ───── */
  async function setImage(listing: Listing, item: Item, field: "banner" | "logo", file: File | null) {
    setBusy(`${listing.resource.key}-${item.id}-${field}`);
    try {
      const url = file ? await uploadFile(file) : "";
      report([await patch(listing.resource.key, item, listing.resource.fields, { [field]: url })], field === "logo" ? "Logo" : "Banner");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the image.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <Spinner label="Loading media" />;

  const tabs: { id: "gallery" | "events"; label: string; show: boolean }[] = [
    { id: "gallery", label: "Gallery", show: !!gallery },
    { id: "events", label: "Event & workshop images", show: !!events || !!workshops },
  ];
  const visibleTabs = tabs.filter((t) => t.show);
  if (!visibleTabs.length) return <p className="panel p-6">You do not have access to any image modules. Ask the Main Administrator to grant Gallery or Events access.</p>;

  const imageCard = (listing: Listing, item: Item) => {
    const titleKey = listing.resource.titleField;
    const hasBanner = typeof item.banner === "string" && item.banner && !item.banner.startsWith("/placeholders/");
    const hasLogo = typeof item.logo === "string" && item.logo;
    const key = (f: string) => `${listing.resource.key}-${item.id}-${f}`;
    const disabled = !item._canEdit || !!busy;
    return (
      <li key={item.id} className="panel media-card">
        <div className="media-card-head">
          <div>
            <p className="h3">{String(item[titleKey] ?? "")}</p>
            <p className="hud">{listing.resource.singular}</p>
          </div>
          <span className={`status ${item.status}`}>{item.status}</span>
        </div>
        {!item._canEdit ? <p className="help">View only — you are not assigned to this item.</p> : null}
        <div className="media-slots">
          {(["logo", "banner"] as const).map((f) => {
            const url = String(item[f] ?? "");
            const real = f === "logo" ? hasLogo : hasBanner;
            return (
              <div key={f} className="media-slot">
                <p className="label">{f === "logo" ? "Logo" : "Banner"}</p>
                <div className={`slot-preview ${f}`}>
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={`${f === "logo" ? "Logo" : "Banner"} of ${String(item[titleKey] ?? "")}`} />
                  ) : (
                    <span className="help">No logo — a generated emblem is shown</span>
                  )}
                </div>
                {!real && f === "banner" ? <p className="help">No banner uploaded — the site shows generated artwork.</p> : null}
                <div className="flex flex-wrap gap-2">
                  <input
                    type="file"
                    id={key(f)}
                    className="sr-only"
                    accept={IMAGE_TYPES.join(",")}
                    disabled={disabled}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setImage(listing, item, f, file);
                      e.target.value = "";
                    }}
                  />
                  <label htmlFor={key(f)} className="btn btn-sm" aria-disabled={disabled} role="button" tabIndex={disabled ? -1 : 0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && document.getElementById(key(f))?.click()}>
                    {busy === key(f) ? "Uploading…" : url ? "Replace" : "Upload"}
                    <span className="sr-only"> {f} for {String(item[titleKey] ?? "")}</span>
                  </label>
                  {url && (f === "logo" || real) ? (
                    <button type="button" className="btn btn-sm btn-danger" disabled={disabled} onClick={() => setImage(listing, item, f, null)}>
                      Remove<span className="sr-only"> {f} for {String(item[titleKey] ?? "")}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </li>
    );
  };

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">Images</h1>
          <p className="muted max-w-2xl">
            Manage the gallery and the banner and logo of every event and workshop. PNG, JPG, WebP, GIF or SVG, up to 5 MB each.
            {gallery && !gallery.isAdmin ? " Your changes are sent to the Main Administrator for approval before they appear on the website." : ""}
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Image areas">
        {visibleTabs.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} className="chip" onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{busy}</p>

      {tab === "gallery" && gallery ? (
        <div id="panel-gallery" role="tabpanel" aria-labelledby="tab-gallery" className="grid gap-6">
          {gallery.canCreate ? (
            <div
              className={`drop-zone ${dragOver ? "over" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); addImages(e.dataTransfer.files); }}
            >
              <p className="h3">Add gallery images</p>
              <p className="muted">Drag images here, or choose several at once. Each image gets a caption from its file name that you can edit.</p>
              <input ref={fileRef} id="gal-files" type="file" multiple accept={IMAGE_TYPES.join(",")} className="sr-only" onChange={(e) => e.target.files && addImages(e.target.files)} disabled={!!busy} />
              <label htmlFor="gal-files" className="btn btn-primary w-fit" role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}>
                {busy ? "Working…" : "Choose images"}
              </label>
            </div>
          ) : (
            <p className="panel p-4 help">You can edit existing gallery images but not add new ones.</p>
          )}

          {galleryItems.length === 0 ? (
            <div className="panel p-8" role="status"><p className="h3">No gallery images yet</p></div>
          ) : (
            <ul className="media-grid" aria-label="Gallery images">
              {galleryItems.map((g, i) => (
                <li key={g.id} className="panel media-tile">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={String(g.image)} alt={String(g.caption ?? "")} loading="lazy" />
                  <div className="media-tile-body">
                    {editCap?.id === g.id ? (
                      <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); saveCaption(g, editCap.text); }}>
                        <label className="sr-only" htmlFor={`cap-${g.id}`}>Caption</label>
                        <input id={`cap-${g.id}`} className="input" value={editCap.text} maxLength={200} onChange={(e) => setEditCap({ id: g.id, text: e.target.value })} autoFocus />
                        <div className="flex gap-2">
                          <button className="btn btn-sm btn-primary" type="submit" disabled={!!busy}>Save</button>
                          <button className="btn btn-sm" type="button" onClick={() => setEditCap(null)}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <p className="font-medium">{String(g.caption ?? "")}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`status ${g.status}`}>{g.status}</span>
                      {g.isPlaceholder ? <span className="badge-sample">Sample</span> : null}
                    </div>
                    {g._canEdit ? (
                      <div className="flex flex-wrap gap-2">
                        <button className="btn btn-sm" disabled={!!busy || i === 0} onClick={() => move(g, -1)} aria-label={`Move “${String(g.caption)}” earlier`}>←</button>
                        <button className="btn btn-sm" disabled={!!busy || i === galleryItems.length - 1} onClick={() => move(g, 1)} aria-label={`Move “${String(g.caption)}” later`}>→</button>
                        <button className="btn btn-sm" disabled={!!busy} onClick={() => setEditCap({ id: g.id, text: String(g.caption ?? "") })}>Caption<span className="sr-only"> of {String(g.caption)}</span></button>
                        <input type="file" id={`rep-${g.id}`} className="sr-only" accept={IMAGE_TYPES.join(",")} disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) replaceGalleryImage(g, f); e.target.value = ""; }} />
                        <label htmlFor={`rep-${g.id}`} className="btn btn-sm" role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && document.getElementById(`rep-${g.id}`)?.click()}>
                          Replace<span className="sr-only"> image {String(g.caption)}</span>
                        </label>
                        <button className="btn btn-sm btn-danger" disabled={!!busy} onClick={() => setConfirmDel(g)}>Delete<span className="sr-only"> {String(g.caption)}</span></button>
                      </div>
                    ) : (
                      <span className="help">View only</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {tab === "events" ? (
        <div id="panel-events" role="tabpanel" aria-labelledby="tab-events" className="grid gap-8">
          {events ? (
            <section aria-labelledby="ev-h" className="grid gap-4">
              <h2 id="ev-h" className="eyebrow">Events</h2>
              {events.items.length === 0 ? <p className="muted">No events yet.</p> : <ul className="media-cards">{[...events.items].sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)).map((i) => imageCard(events, i))}</ul>}
            </section>
          ) : null}
          {workshops ? (
            <section aria-labelledby="ws-h" className="grid gap-4">
              <h2 id="ws-h" className="eyebrow">Workshops</h2>
              {workshops.items.length === 0 ? <p className="muted">No workshops yet.</p> : <ul className="media-cards">{[...workshops.items].sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)).map((i) => imageCard(workshops, i))}</ul>}
            </section>
          ) : null}
        </div>
      ) : null}

      {confirmDel ? (
        <div className="modal-back" style={{ justifyContent: "center", alignItems: "center" }}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="gdel-title" style={{ height: "auto", width: "min(480px, 92%)", borderLeftWidth: 1 }}>
            <h2 id="gdel-title" className="h3">Delete “{String(confirmDel.caption ?? "this image")}”?</h2>
            <p className="muted mt-2">{gallery?.isAdmin ? "It is removed from the website immediately." : "A deletion request is sent to the Main Administrator for approval."}</p>
            <div className="flex gap-3 mt-6">
              <button className="btn btn-primary" onClick={() => removeGallery(confirmDel)} autoFocus>{gallery?.isAdmin ? "Delete" : "Request deletion"}</button>
              <button className="btn" onClick={() => setConfirmDel(null)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
