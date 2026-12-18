"use client";

import { useCallback, useEffect, useState } from "react";
import { api, fmtDateTime } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";
import { Spinner } from "@/design-system/ui";
import type { Enquiry, Subscriber } from "@/domain/types";

export function MessagesClient() {
  const toast = useToast();
  const [tab, setTab] = useState<"enquiries" | "subscribers">("enquiries");
  const [data, setData] = useState<{ enquiries: Enquiry[]; subscribers: Subscriber[] } | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await api("/api/admin/messages"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function toggleRead(m: Enquiry, read: boolean) {
    try {
      await api(`/api/admin/messages/enquiries/${m.id}`, { method: "PATCH", body: { read } });
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed.");
    }
  }
  async function del(kind: "enquiries" | "subscribers", id: string) {
    try {
      await api(`/api/admin/messages/${kind}/${id}`, { method: "DELETE" });
      toast.success("Deleted.");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed.");
    }
  }

  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!data) return <Spinner label="Loading messages" />;
  const unread = data.enquiries.filter((e) => !e.read).length;

  return (
    <div className="grid gap-6">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">Enquiries & newsletter</h1>
          <p className="muted max-w-2xl">Messages from the contact form and email subscribers. Visible to the Main Administrator only.</p>
        </div>
      </div>
      <div role="tablist" className="tabs" aria-label="Message type">
        <button role="tab" className="chip" aria-selected={tab === "enquiries"} onClick={() => setTab("enquiries")}>Enquiries ({data.enquiries.length}{unread ? `, ${unread} unread` : ""})</button>
        <button role="tab" className="chip" aria-selected={tab === "subscribers"} onClick={() => setTab("subscribers")}>Subscribers ({data.subscribers.length})</button>
      </div>

      {tab === "enquiries" ? (
        <>
          <div><a className="btn btn-sm" href="/api/admin/messages?format=csv&kind=enquiries" download>Export CSV ↓</a></div>
          {data.enquiries.length === 0 ? (
            <div className="panel p-8"><p className="h3">No enquiries yet.</p></div>
          ) : (
            <ul className="grid gap-3">
              {data.enquiries.map((m) => (
                <li key={m.id} className="panel p-4 grid gap-2" style={!m.read ? { borderLeft: "6px solid var(--accent)" } : undefined}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-semibold">{m.subject}{!m.read ? <span className="badge-sample ml-2">New</span> : null}</p>
                      <p className="help">{m.name} · <a className="u-link" href={`mailto:${m.email}`}>{m.email}</a> · {fmtDateTime(m.createdAt)}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <button className="btn btn-sm" aria-expanded={open === m.id} onClick={() => { setOpen(open === m.id ? null : m.id); if (!m.read) toggleRead(m, true); }}>
                        {open === m.id ? "Hide" : "Read"}
                      </button>
                      <button className="btn btn-sm" onClick={() => toggleRead(m, !m.read)}>{m.read ? "Mark unread" : "Mark read"}</button>
                      <button className="btn btn-sm btn-danger" onClick={() => del("enquiries", m.id)}>Delete</button>
                    </div>
                  </div>
                  {open === m.id ? <p className="whitespace-pre-wrap panel-solid p-3">{m.message}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <div><a className="btn btn-sm" href="/api/admin/messages?format=csv&kind=subscribers" download>Export CSV ↓</a></div>
          {data.subscribers.length === 0 ? (
            <div className="panel p-8"><p className="h3">No subscribers yet.</p></div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <caption className="sr-only">Newsletter subscribers</caption>
                <thead><tr><th scope="col">Email</th><th scope="col">Subscribed</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {data.subscribers.map((s) => (
                    <tr key={s.id}>
                      <td>{s.email}</td>
                      <td>{fmtDateTime(s.createdAt)}</td>
                      <td className="text-right"><button className="btn btn-sm btn-danger" onClick={() => del("subscribers", s.id)}>Remove<span className="sr-only"> {s.email}</span></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
