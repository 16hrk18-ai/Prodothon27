"use client";

import { useMemo, useState } from "react";
import type { CategoryItem, EventItem, ScheduleItem } from "@/domain/content";
import { ScheduleRows } from "./blocks";
import { EmptyState } from "@/design-system/ui";
import { formatDate } from "@/lib/format";

export function ScheduleExplorer({ items, events, categories }: { items: ScheduleItem[]; events: EventItem[]; categories: CategoryItem[] }) {
  const days = useMemo(() => Array.from(new Set(items.map((i) => i.date))).sort(), [items]);
  const types = useMemo(() => Array.from(new Set(items.map((i) => i.type).filter(Boolean))).sort(), [items]);
  const [day, setDay] = useState<string>("all");
  const [type, setType] = useState("");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items
      .filter((i) => (day === "all" || i.date === day) && (!type || i.type === type) && (!cat || i.categoryId === cat))
      .filter((i) => !needle || [i.title, i.venue, i.description].join(" ").toLowerCase().includes(needle))
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  }, [items, day, type, cat, q]);

  const grouped = useMemo(() => {
    const m = new Map<string, ScheduleItem[]>();
    shown.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return Array.from(m.entries());
  }, [shown]);

  const usedCats = categories.filter((c) => items.some((i) => i.categoryId === c.id));

  return (
    <div className="grid gap-8">
      <div className="grid gap-5">
        <div role="tablist" aria-label="Day" className="tabs">
          <button role="tab" className="chip" aria-selected={day === "all"} onClick={() => setDay("all")}>
            All days
          </button>
          {days.map((d, i) => (
            <button key={d} role="tab" className="chip" aria-selected={day === d} onClick={() => setDay(d)}>
              Day {i + 1} · {formatDate(d, { day: "numeric", month: "short" })}
            </button>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="field">
            <label className="label" htmlFor="sch-q">Search schedule</label>
            <input id="sch-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or venue" />
          </div>
          <div className="field">
            <label className="label" htmlFor="sch-type">Type</label>
            <select id="sch-type" className="select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="sch-cat">Category</label>
            <select id="sch-cat" className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">All categories</option>
              {usedCats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="help" role="status" aria-live="polite">
        {shown.length} {shown.length === 1 ? "session" : "sessions"}
      </p>

      {grouped.length === 0 ? (
        <EmptyState title="Nothing scheduled for these filters">Try another day or clear the filters.</EmptyState>
      ) : (
        grouped.map(([date, list], i) => (
          <section key={date} aria-label={formatDate(date)} className="grid gap-4 lg:grid-cols-[220px_1fr] lg:gap-10">
            <div className="lg:tl-day self-start">
              <p className="num day-num">{String(days.indexOf(date) + 1).padStart(2, "0")}</p>
              <p className="eyebrow mt-3">Day {days.indexOf(date) + 1}</p>
              <p className="muted mt-1">{formatDate(date)}</p>
            </div>
            <ScheduleRows items={list} events={events} />
            {i === grouped.length - 1 && list.some((s) => s.isPlaceholder) ? null : null}
          </section>
        ))
      )}
    </div>
  );
}
