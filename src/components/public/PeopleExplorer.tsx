"use client";

import { useMemo, useState } from "react";
import type { EventItem, PersonItem } from "@/domain/content";
import { Portrait } from "./blocks";
import { EmptyState, SampleBadge } from "@/design-system/ui";
import { Modal } from "@/design-system/Modal";

type Kind = "all" | "speakers" | "judges";

export function PeopleExplorer({ speakers, judges, events }: { speakers: PersonItem[]; judges: PersonItem[]; events: EventItem[] }) {
  const [kind, setKind] = useState<Kind>("all");
  const [eventId, setEventId] = useState("");
  const usedEvents = events.filter((e) => [...speakers, ...judges].some((p) => p.eventId === e.id));
  const filt = (l: PersonItem[]) => l.filter((p) => !eventId || p.eventId === eventId);
  const sp = useMemo(() => (kind === "judges" ? [] : filt(speakers)), [kind, eventId, speakers]); // eslint-disable-line react-hooks/exhaustive-deps
  const jd = useMemo(() => (kind === "speakers" ? [] : filt(judges)), [kind, eventId, judges]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = (id: string) => events.find((e) => e.id === id)?.name;
  const [sel, setSel] = useState<PersonItem | null>(null);

  const group = (label: string, list: PersonItem[]) =>
    list.length === 0 ? null : (
      <section aria-labelledby={`g-${label}`} className="grid gap-6">
        <h2 id={`g-${label}`} className="h2">{label}</h2>
        <ul className="grid gap-8 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" className="card-link text-left w-full grid gap-3 content-start" onClick={() => setSel(p)} aria-haspopup="dialog">
                <Portrait src={p.photo} seed={p.id || p.name} name={p.name} />
                <span className="grid gap-1">
                  <span className="h3 card-title">{p.name}</span>
                  <span className="text-sm muted">{[p.designation, p.organisation].filter(Boolean).join(" · ") || "Details to be announced"}</span>
                  <span className="link-arrow w-fit mt-1">Profile <span aria-hidden="true">→</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="grid gap-12">
      <div className="flex flex-wrap items-end gap-6">
        <div role="group" aria-label="Show" className="flex gap-2 flex-wrap">
          {(["all", "speakers", "judges"] as Kind[]).map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === "all" ? "Everyone" : k === "speakers" ? "Speakers" : "Judges"}
            </button>
          ))}
        </div>
        {usedEvents.length > 0 ? (
          <div className="field">
            <label className="label" htmlFor="ppl-event">Associated event</label>
            <select id="ppl-event" className="select" value={eventId} onChange={(e) => setEventId(e.target.value)}>
              <option value="">All events</option>
              {usedEvents.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
      {sp.length + jd.length === 0 ? <EmptyState title="No profiles to show yet">Speakers and judges will be announced soon.</EmptyState> : null}
      {group("Speakers", sp)}
      {group("Judges", jd)}
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""} label="Profile">
        {sel ? (
          <>
            <p className="mono" style={{ color: "var(--accent-text)" }}>
              {[sel.designation, sel.organisation].filter(Boolean).join(" · ") || "Details to be announced"}
            </p>
            {sel.eventId && name(sel.eventId) ? <p className="tag w-fit">{name(sel.eventId)}</p> : null}
            <p className="muted">{sel.bio || "Biography to be announced."}</p>
            <SampleBadge show={sel.isPlaceholder} />
          </>
        ) : null}
      </Modal>
    </div>
  );
}
