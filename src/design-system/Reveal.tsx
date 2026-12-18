"use client";

import { useEffect, useRef, useState } from "react";

/** Adds `.in` when scrolled into view. Content is fully visible without JS or with reduced motion (see globals.css). */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  as?: "div" | "li" | "section" | "article";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} className={`reveal ${shown ? "in" : ""} ${className}`} style={{ ["--d" as string]: `${delay}ms` }}>
      {children}
    </Comp>
  );
}

/** Dynamic section separator that draws itself in when scrolled into view.
 *  circuit: line + node + circuit trace · ruler: measuring scale · arc: sweeping curve. */
export function ShapeDivider({ variant = "circuit", label }: { variant?: "circuit" | "ruler" | "arc"; label?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        setShown(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cls = shown ? "in" : "";
  if (variant === "ruler")
    return (
      <div ref={ref} aria-hidden="true">
        <div className={`sdiv-ruler ${cls}`}>
          <i />
          <b style={{ left: 0 }}>{label ?? "000"}</b>
          <b style={{ right: 0 }}>360</b>
        </div>
      </div>
    );
  if (variant === "arc")
    return (
      <div ref={ref} className={`sdiv-arc ${cls}`} aria-hidden="true">
        <svg viewBox="0 0 1200 56" preserveAspectRatio="none" fill="none">
          <path d="M0 52C300 52 380 6 600 6S900 52 1200 52" pathLength={1} stroke="var(--accent)" strokeWidth="1.2" />
          <path d="M0 40C300 40 380 -6 600 -6S900 40 1200 40" pathLength={1} stroke="var(--line-strong)" strokeWidth="1" />
        </svg>
      </div>
    );
  return (
    <div ref={ref} aria-hidden="true">
      <div className={`sdiv ${cls}`}>
        <span className="nd f" />
        <span className="ln" />
        <svg width="120" height="20" viewBox="0 0 120 20" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M0 10H30L40 2H70L80 18H90L96 10H120" pathLength={1} />
        </svg>
        <span className="ln" style={{ ["--d" as string]: "200ms" }} />
        <span className="nd" />
      </div>
    </div>
  );
}
