"use client";

import { useEffect, useState } from "react";
import { parseEventInstant } from "@/lib/format";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ target, isPlaceholder }: { target: string; isPlaceholder?: boolean }) {
  const instant = parseEventInstant(target);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (instant === null) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [instant]);

  if (instant === null) {
    return (
      <div className="panel p-8 md:p-12" role="status">
        <p className="hud mb-3">
          <b>STATUS</b> // AWAITING DATE
        </p>
        <p className="h3">Dates to be announced</p>
        <p className="muted mt-2">The countdown will start as soon as the organisers confirm the date.</p>
      </div>
    );
  }

  const diff = now === null ? null : instant - now;
  const over = diff !== null && diff <= 0;
  const p = parts(diff ?? 0);
  const cells: [string, string][] = [
    [diff === null ? "––" : String(p.d), "Days"],
    [diff === null ? "––" : pad(p.h), "Hours"],
    [diff === null ? "––" : pad(p.m), "Minutes"],
    [diff === null ? "––" : pad(p.s), "Seconds"],
  ];

  return (
    <div>
      {over ? (
        <p className="h3 mb-4" role="status">
          Prodothon 2027 has begun.
        </p>
      ) : null}
      <div className="cd" role="timer" aria-label={diff === null ? "Countdown to Prodothon 2027" : `${p.d} days ${p.h} hours ${p.m} minutes remaining`}>
        {cells.map(([v, label]) => (
          <div key={label}>
            <span key={over ? "00" : v} className={`num ${label === "Days" || diff === null ? "" : "tick"}`} aria-hidden="true">
              {over ? "00" : v}
            </span>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <p className="hud mt-4">
        <b>STATUS</b> // {diff === null ? "SYNCING CLOCK" : over ? "EVENT LIVE" : isPlaceholder ? "PLACEHOLDER DATE — NOT OFFICIAL" : "COUNTING DOWN"}
        {diff !== null && !over && !isPlaceholder ? <span> · IST</span> : null}
      </p>
    </div>
  );
}
