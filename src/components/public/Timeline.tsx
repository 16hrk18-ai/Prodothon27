"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { EventItem, ScheduleItem } from "@/domain/content";
import { formatDate, formatTime } from "@/lib/format";
import { SampleBadge } from "@/design-system/ui";

/** Interactive timeline: day tabs → timeline nodes → detail panel. Fully keyboard operable (↑/↓/←/→). */
export function Timeline({ items, events }: { items: ScheduleItem[]; events: EventItem[] }) {
  const reduce = useReducedMotion();
  const sorted = useMemo(() => [...items].sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime)), [items]);
  const days = useMemo(() => Array.from(new Set(sorted.map((s) => s.date))), [sorted]);
  const [day, setDay] = useState(days[0] ?? "");
  const dayItems = sorted.filter((s) => s.date === day);
  const [selId, setSelId] = useState<string>(dayItems[0]?.id ?? "");
  const sel = dayItems.find((s) => s.id === selId) ?? dayItems[0];
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  if (sorted.length === 0) return null;
  const ev = sel?.eventId ? events.find((e) => e.id === sel.eventId) : undefined;

  const pickDay = (d: string) => {
    setDay(d);
    setSelId(sorted.find((s) => s.date === d)?.id ?? "");
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = dayItems.findIndex((s) => s.id === sel?.id);
    const n = e.key === "Home" ? 0 : e.key === "End" ? dayItems.length - 1 : Math.min(dayItems.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)));
    setSelId(dayItems[n].id);
    refs.current[dayItems[n].id]?.focus();
  };

  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Choose a day" className="flex flex-wrap gap-2">
        {days.map((d, i) => (
          <button key={d} type="button" className="chip" aria-pressed={d === day} onClick={() => pickDay(d)}>
            Day {String(i + 1).padStart(2, "0")} · {formatDate(d, { day: "numeric", month: "short" })}
          </button>
        ))}
      </div>
      <div className="tl">
        <div className="tl-list" role="tablist" aria-orientation="vertical" aria-label="Timeline events" onKeyDown={onKey}>
          {dayItems.map((s) => (
            <button
              key={s.id}
              ref={(el) => {
                refs.current[s.id] = el;
              }}
              type="button"
              role="tab"
              id={`tl-tab-${s.id}`}
              aria-selected={s.id === sel?.id}
              aria-controls="tl-panel"
              tabIndex={s.id === sel?.id ? 0 : -1}
              className="tl-node"
              onClick={() => setSelId(s.id)}
            >
              <span className="tl-time">{formatTime(s.startTime)}</span>
              <span className="font-semibold">{s.title}</span>
            </button>
          ))}
        </div>
        <div id="tl-panel" role="tabpanel" aria-labelledby={sel ? `tl-tab-${sel.id}` : undefined} className="panel tl-detail" aria-live="polite">
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div
                key={sel.id}
                className="grid gap-3"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
              >
                <p className="hud">
                  <b>{formatDate(sel.date, { weekday: "long", day: "numeric", month: "long" })}</b>
                </p>
                <h3 className="h3">{sel.title}</h3>
                <p className="mono" style={{ color: "var(--accent-text)" }}>
                  {formatTime(sel.startTime)}
                  {sel.endTime ? ` → ${formatTime(sel.endTime)}` : ""}
                  {sel.venue ? ` · ${sel.venue}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sel.type ? <span className="tag">{sel.type}</span> : null}
                  <SampleBadge show={sel.isPlaceholder} />
                </div>
                {sel.description ? <p className="muted">{sel.description}</p> : null}
                {ev ? (
                  <Link href={`/events/${ev.slug}`} className="link-arrow w-fit">
                    {ev.name} <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
