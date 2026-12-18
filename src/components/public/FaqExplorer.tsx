"use client";

import { useMemo, useState } from "react";
import type { FaqItem } from "@/domain/content";
import { FaqList } from "./blocks";
import { EmptyState } from "@/design-system/ui";

export function FaqExplorer({ faqs }: { faqs: FaqItem[] }) {
  const cats = useMemo(() => Array.from(new Set(faqs.map((f) => f.category).filter(Boolean))).sort(), [faqs]);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return faqs.filter((f) => (!cat || f.category === cat) && (!n || `${f.question} ${f.answer}`.toLowerCase().includes(n)));
  }, [faqs, cat, q]);

  return (
    <div className="grid gap-8">
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div className="field max-w-md">
          <label className="label" htmlFor="faq-q">Search questions</label>
          <input id="faq-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. registration, venue…" />
        </div>
        <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={cat === ""} onClick={() => setCat("")}>All</button>
          {cats.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>
      <p className="help" role="status" aria-live="polite">{shown.length} {shown.length === 1 ? "answer" : "answers"}</p>
      {shown.length === 0 ? (
        <EmptyState title="No matching questions">
          Can’t find it? Use the contact form and we’ll get back to you.
        </EmptyState>
      ) : (
        <FaqList items={shown} query={q.trim()} />
      )}
    </div>
  );
}
