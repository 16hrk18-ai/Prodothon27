"use client";

import { useMemo, useState } from "react";
import type { CategoryItem, EventItem } from "@/domain/content";
import { EventCard } from "./blocks";
import { EmptyState } from "@/design-system/ui";

export function EventExplorer({ events, categories, initialCategory = "" }: { events: EventItem[]; categories: CategoryItem[]; initialCategory?: string }) {
  const valid = categories.some((c) => c.slug === initialCategory) ? initialCategory : "";
  const [cat, setCat] = useState(valid);
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const catId = categories.find((c) => c.slug === cat)?.id;
    return events.filter(
      (e) =>
        (!catId || e.categoryId === catId) &&
        (!needle || [e.name, e.shortDescription, e.fullDescription, e.venue].join(" ").toLowerCase().includes(needle))
    );
  }, [events, categories, cat, q]);

  const pick = (slug: string) => {
    setCat(slug);
    try {
      const url = new URL(window.location.href);
      if (slug) url.searchParams.set("category", slug);
      else url.searchParams.delete("category");
      window.history.replaceState(null, "", url);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid gap-8">
      <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div className="field max-w-md">
          <label className="label" htmlFor="event-search">
            Search events
          </label>
          <input id="event-search" type="search" className="input" placeholder="Search by name, topic or venue" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={cat === ""} onClick={() => pick("")}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="chip" aria-pressed={cat === c.slug} onClick={() => pick(c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <p className="help" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? "event" : "events"}
        {cat ? ` in ${categories.find((c) => c.slug === cat)?.name}` : ""}
        {q ? ` matching “${q}”` : ""}
      </p>

      {results.length === 0 ? (
        <EmptyState
          title="No events match"
          action={
            <button
              className="btn btn-sm"
              onClick={() => {
                setQ("");
                pick("");
              }}
            >
              Clear filters
            </button>
          }
        >
          Try a different search or category.
        </EmptyState>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <EventCard event={e} category={categories.find((c) => c.id === e.categoryId)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
