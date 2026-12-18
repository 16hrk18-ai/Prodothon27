"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EditionItem, GalleryItem } from "@/domain/content";
import { EmptyState } from "@/design-system/ui";

export function Gallery({ items, editions }: { items: GalleryItem[]; editions: EditionItem[] }) {
  const [edition, setEdition] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const shown = items.filter((g) => !edition || g.editionId === edition);

  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % shown.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + shown.length) % shown.length));
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, shown.length, close]);

  const current = open !== null ? shown[open] : null;

  return (
    <div className="grid gap-6">
      {editions.length > 1 ? (
        <div role="group" aria-label="Filter by edition" className="flex gap-2 flex-wrap">
          <button className="chip" aria-pressed={edition === ""} onClick={() => setEdition("")}>All</button>
          {editions.map((e) => (
            <button key={e.id} className="chip" aria-pressed={edition === e.id} onClick={() => setEdition(e.id)}>{e.year}</button>
          ))}
        </div>
      ) : null}
      {shown.length === 0 ? (
        <EmptyState title="No photos yet">Photos from previous editions will appear here.</EmptyState>
      ) : (
        <ul className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((g, i) => (
            <li key={g.id}>
              <button
                type="button"
                className="block w-full text-left"
                onClick={(e) => {
                  lastFocus.current = e.currentTarget;
                  setOpen(i);
                }}
                aria-label={`Open photo: ${g.caption}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.image} alt={g.caption} width={400} height={400} loading="lazy" decoding="async" className="media !aspect-square" />
                <span className="block text-sm mt-2 muted">{g.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {current ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.caption} onClick={close}>
          <div className="grid gap-4 justify-items-center text-white" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.image} alt={current.caption} />
            <p>{current.caption}</p>
            <div className="flex gap-2">
              <button className="btn btn-sm" style={{ color: "#fff", borderColor: "#fff" }} onClick={() => setOpen((open! - 1 + shown.length) % shown.length)}>← Previous</button>
              <button ref={closeRef} className="btn btn-sm btn-primary" onClick={close}>Close</button>
              <button className="btn btn-sm" style={{ color: "#fff", borderColor: "#fff" }} onClick={() => setOpen((open! + 1) % shown.length)}>Next →</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
