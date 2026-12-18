"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatDate, timeRange } from "@/lib/format";

export interface RadarEvent {
  id: string;
  name: string;
  slug: string;
  date?: string;
  time?: string;
  endTime?: string;
}

const C = 280; // centre of the 560 × 560 drawing
const RINGS = [218, 166, 114];
const SECONDS_PER_EVENT = 3.4; // how long the beam spends on each event

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.round((C + r * Math.cos(a)) * 100) / 100, Math.round((C + r * Math.sin(a)) * 100) / 100] as const;
};
const ticks = (r: number, n: number, long: number, short: number, every: number) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const deg = (360 / n) * i;
    const [x1, y1] = polar(r, deg);
    const [x2, y2] = polar(r - (i % every === 0 ? long : short), deg);
    d += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return d;
};
const short = (s: string, n = 24) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const cubeFaces = (r: number) => {
  const p = (d: number) => polar(r, d);
  const [t, ur, lr, b, ll, ul] = [p(0), p(60), p(120), p(180), p(240), p(300)];
  return {
    top: `M${C} ${C}L${ul[0]} ${ul[1]}L${t[0]} ${t[1]}L${ur[0]} ${ur[1]}Z`,
    left: `M${C} ${C}L${ul[0]} ${ul[1]}L${ll[0]} ${ll[1]}L${b[0]} ${b[1]}Z`,
    right: `M${C} ${C}L${ur[0]} ${ur[1]}L${lr[0]} ${lr[1]}L${b[0]} ${b[1]}Z`,
  };
};

/**
 * Interactive event radar for the hero.
 *  • Every dot is one event. A beam sweeps round the dial; as it passes a dot, that dot lights up and its name is shown.
 *  • Hovering or focusing a dot pauses the sweep on it. Clicking (or Enter) opens that event's page.
 *  • Reduced motion: no sweep, the first event is shown and hover/focus/click still work.
 * The readout under the dial is real text + a real link, so nothing depends on hitting a moving target.
 */
export function EventRadar({ events }: { events: RadarEvent[] }) {
  const n = events.length;
  const beamRef = useRef<SVGGElement>(null);
  const [active, setActive] = useState(0);
  const holdRef = useRef<number | null>(null); // dot index the visitor is pointing at
  const angleRef = useRef(0);
  const activeRef = useRef(0);

  // evenly spaced angles, first one slightly off the vertical so the dial never looks mechanical
  const dots = useMemo(
    () =>
      events.map((e, i) => {
        const angle = (360 / n) * i + 24;
        const r = RINGS[i % RINGS.length];
        const [x, y] = polar(r, angle);
        return { e, i, angle: angle % 360, x, y, r };
      }),
    [events, n]
  );
  const sorted = useMemo(() => [...dots].sort((a, b) => a.angle - b.angle), [dots]);

  const setBeam = useCallback((deg: number) => {
    angleRef.current = deg;
    if (beamRef.current) beamRef.current.style.transform = `rotate(${deg}deg)`;
  }, []);

  const select = useCallback(
    (i: number) => {
      activeRef.current = i;
      setActive(i);
    },
    []
  );

  useEffect(() => {
    if (n === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setBeam(dots[0].angle);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const speed = 360 / (n * SECONDS_PER_EVENT); // degrees per second
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (holdRef.current === null) {
        const next = (angleRef.current + speed * dt) % 360;
        setBeam(next);
        // active dot = the last one the beam has passed
        let hit = sorted[sorted.length - 1];
        for (const d of sorted) if (d.angle <= next) hit = d;
        if (hit.i !== activeRef.current) select(hit.i);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, dots, sorted, setBeam, select]);

  if (n === 0) return null;

  const hold = (i: number) => {
    holdRef.current = i;
    setBeam(dots[i].angle);
    select(i);
  };
  const release = () => {
    holdRef.current = null;
  };

  const cur = dots[Math.min(active, n - 1)];
  const faces = cubeFaces(46);
  const trail = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    const [x1, y1] = polar(262, -k * 5 - 5);
    const [x2, y2] = polar(262, -k * 5);
    return { d: `M${C} ${C}L${x1} ${y1}A262 262 0 0 1 ${x2} ${y2}Z`, o: 0.22 - k * 0.026 };
  });
  const labelW = Math.min(240, short(cur.e.name).length * 8 + 26);
  const labelRight = cur.x < C;
  const lx = labelRight ? cur.x - 22 - labelW : cur.x + 22;
  const ly = cur.y - 15;

  return (
    <>
      <div>
        <svg viewBox="0 0 560 560" className="art radar" fill="none" strokeWidth={1} role="group" aria-label="Event radar. Each dot is an event; select a dot to open its page.">
          <g className="ly">
            <circle cx={C} cy={C} r="266" stroke="var(--line-strong)" />
            <path d={ticks(266, 120, 12, 6, 10)} stroke="var(--line-strong)" />
            <circle cx={C} cy={C} r="246" stroke="var(--line-strong)" strokeDasharray="1 5" />
            {[0, 90, 180, 270].map((d) => {
              const [x, y] = polar(284, d);
              return (
                <text key={d} x={x} y={y} fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="1.2" textAnchor="middle" dominantBaseline="middle">
                  {String(d).padStart(3, "0")}°
                </text>
              );
            })}
          </g>

          <g className="ly">
            {RINGS.map((r, i) => (
              <circle key={r} cx={C} cy={C} r={r} stroke={i === 1 ? "var(--accent-2)" : "var(--accent)"} strokeOpacity={0.45} strokeDasharray={i === 2 ? "5 6" : i === 0 ? "2 7" : undefined} />
            ))}
            <path d={`M${C} 20V540M20 ${C}H540`} stroke="var(--line-strong)" strokeOpacity={0.5} />
            <path d="M96 96L464 464M464 96L96 464" stroke="var(--line-strong)" strokeOpacity={0.22} strokeDasharray="2 8" />
            {/* decorative drifting markers (not events) */}
            <g className="spin-a">
              {[0, 1, 2].map((k) => {
                const [x, y] = polar(RINGS[0], k * 120 + 70);
                return <rect key={k} x={x - 3} y={y - 3} width="6" height="6" fill="var(--bg)" stroke="var(--accent)" strokeOpacity={0.6} transform={`rotate(45 ${x} ${y})`} />;
              })}
            </g>
            <g className="spin-b">
              {[0, 1].map((k) => {
                const [x, y] = polar(RINGS[1], k * 180 + 30);
                return <rect key={k} x={x - 3} y={y - 3} width="6" height="6" fill="var(--bg)" stroke="var(--accent-2)" strokeOpacity={0.6} transform={`rotate(45 ${x} ${y})`} />;
              })}
            </g>
          </g>

          {/* sweeping beam */}
          <g ref={beamRef} className="radar-beam" style={{ transformOrigin: `${C}px ${C}px` }} pointerEvents="none">
            {trail.map((t, k) => (
              <path key={k} d={t.d} fill="var(--accent)" fillOpacity={Math.max(0.02, t.o)} stroke="none" />
            ))}
            <path d={`M${C} ${C}V18`} stroke="var(--accent)" strokeWidth={1.6} />
            <circle cx={C} cy={18} r="3" fill="var(--accent)" stroke="none" />
          </g>

          {/* isometric core */}
          <g className="ly" pointerEvents="none">
            <g stroke="var(--accent)" strokeLinejoin="round">
              <path d={faces.top} fill="var(--accent)" fillOpacity={0.3} />
              <path d={faces.left} fill="var(--accent)" fillOpacity={0.08} />
              <path d={faces.right} fill="var(--accent)" fillOpacity={0.16} />
            </g>
            <circle cx={C} cy={C} r="62" stroke="var(--accent)" strokeOpacity={0.4} />
          </g>

          {/* connector from core to the active event */}
          <path d={`M${C} ${C}L${cur.x} ${cur.y}`} stroke="var(--accent)" strokeOpacity={0.55} strokeDasharray="3 5" pointerEvents="none" />

          {/* event dots */}
          <g className="ly">
            {dots.map((d) => {
              const on = d.i === cur.i;
              return (
                <Link
                  key={d.e.id}
                  href={`/events/${d.e.slug}`}
                  className="rdot"
                  data-active={on}
                  aria-label={`${d.e.name}${d.e.date ? `, ${formatDate(d.e.date, { day: "numeric", month: "short" })}` : ""} — open event page`}
                  onMouseEnter={() => hold(d.i)}
                  onMouseLeave={release}
                  onFocus={() => hold(d.i)}
                  onBlur={release}
                >
                  <circle cx={d.x} cy={d.y} r="30" fill="transparent" stroke="none" />
                  <circle className="rdot-halo" cx={d.x} cy={d.y} r={on ? 21 : 15} />
                  <circle className="rdot-core" cx={d.x} cy={d.y} r={on ? 13 : 10} />
                  <text x={d.x} y={d.y} className="rdot-n" textAnchor="middle" dominantBaseline="central">
                    {d.i + 1}
                  </text>
                </Link>
              );
            })}
          </g>

          {/* name of the highlighted event, next to its dot */}
          <g pointerEvents="none" className="radar-label" key={cur.e.id}>
            <rect x={lx} y={ly} width={labelW} height="30" rx="2" fill="var(--bg)" stroke="var(--accent)" />
            <text x={lx + 12} y={ly + 15} fill="var(--fg)" fontFamily="var(--font-body)" fontWeight="500" fontSize="14" dominantBaseline="central">
              {short(cur.e.name)}
            </text>
          </g>
        </svg>
      </div>

      <aside className="radar-readout" aria-live="polite">
        <span className="hud">
          <b>Event {String(cur.i + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
        </span>
        <strong>{cur.e.name}</strong>
        <span className="hud">{[cur.e.date ? formatDate(cur.e.date, { day: "numeric", month: "short" }) : "", timeRange(cur.e.time, cur.e.endTime)].filter(Boolean).join(" · ") || "Date to be announced"}</span>
        <Link href={`/events/${cur.e.slug}`} className="link-arrow w-fit">
          Open event <span aria-hidden="true">→</span>
        </Link>
      </aside>
    </>
  );
}
