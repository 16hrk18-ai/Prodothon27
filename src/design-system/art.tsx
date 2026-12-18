/**
 * Prodothon visual art layer — original, purposeful SVG compositions.
 * Everything here is server-safe (no hooks), uses CSS variables for stroke/fill so it re-colours with each theme,
 * and is deterministic (same seed → same drawing) so server and client renders match.
 * Nothing here is a logo: the official Prodothon / PSG marks are separate placeholders.
 */
import type { ReactNode } from "react";

const A = "var(--accent)";
const A2 = "var(--accent-2)";
const A3 = "var(--accent-3)";
const L = "var(--line-strong)";
const SW = 1;

/* ── deterministic helpers ─────────────────────────────── */
export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))] as const;
};
function ticks(cx: number, cy: number, r: number, n: number, long: number, short: number, every: number) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const deg = (360 / n) * i;
    const len = i % every === 0 ? long : short;
    const [x1, y1] = pt(cx, cy, r, deg);
    const [x2, y2] = pt(cx, cy, r - len, deg);
    d += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return d;
}
function blob(cx: number, cy: number, base: number, amp: number, k: number, phase: number, steps = 72) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = base + amp * Math.sin(k * t + phase) + amp * 0.5 * Math.sin((k + 2) * t - phase * 1.7);
    d += `${i === 0 ? "M" : "L"}${r2(cx + r * Math.cos(t))} ${r2(cy + r * Math.sin(t))}`;
  }
  return d + "Z";
}
/** isometric cube centred on (cx,cy) with circumradius r → three faces */
function cubePaths(cx: number, cy: number, r: number) {
  const [tx, ty] = pt(cx, cy, r, 0);
  const [ux, uy] = pt(cx, cy, r, 60);
  const [lx, ly] = pt(cx, cy, r, 120);
  const [bx, by] = pt(cx, cy, r, 180);
  const [dx, dy] = pt(cx, cy, r, 240);
  const [vx, vy] = pt(cx, cy, r, 300);
  return {
    top: `M${cx} ${cy}L${vx} ${vy}L${tx} ${ty}L${ux} ${uy}Z`,
    left: `M${cx} ${cy}L${vx} ${vy}L${dx} ${dy}L${bx} ${by}Z`,
    right: `M${cx} ${cy}L${ux} ${uy}L${lx} ${ly}L${bx} ${by}Z`,
  };
}
const Cube = ({ cx, cy, r, c = A, o = 1 }: { cx: number; cy: number; r: number; c?: string; o?: number }) => {
  const p = cubePaths(cx, cy, r);
  return (
    <g opacity={o} stroke={c} strokeWidth={SW} strokeLinejoin="round">
      <path d={p.top} fill={c} fillOpacity={0.28} />
      <path d={p.left} fill={c} fillOpacity={0.08} />
      <path d={p.right} fill={c} fillOpacity={0.16} />
    </g>
  );
};
const Svg = ({ vb, children, label }: { vb: string; children: ReactNode; label?: string }) => (
  <svg viewBox={vb} className="art" fill="none" strokeWidth={SW} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
    {children}
  </svg>
);

/* ═══════ HERO: orbital technical diagram with an isometric core ═══════ */
export function OrbitalDiagram() {
  const orbits = [
    { r: 218, n: 3, c: A, dash: "2 7" },
    { r: 166, n: 2, c: A2, dash: "" },
    { r: 114, n: 2, c: A, dash: "5 6" },
  ];
  return (
    <svg viewBox="0 0 560 560" className="art" fill="none" strokeWidth={SW} aria-hidden="true">
      {/* outer measuring ring */}
      <g className="ly">
        <circle cx="280" cy="280" r="266" stroke={L} />
        <path d={ticks(280, 280, 266, 120, 12, 6, 10)} stroke={L} />
        <circle cx="280" cy="280" r="246" stroke={L} strokeDasharray="1 5" />
        {[0, 90, 180, 270].map((d) => {
          const [x, y] = pt(280, 280, 284, d);
          return (
            <text key={d} x={x} y={y} fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="1.2" textAnchor="middle" dominantBaseline="middle">
              {String(d).padStart(3, "0")}°
            </text>
          );
        })}
      </g>
      {/* orbits with satellites */}
      <g className="ly spin-a">
        {orbits.map((o, i) => (
          <g key={o.r} className={i === 1 ? "spin-b" : i === 2 ? "spin-c" : undefined}>
            <circle cx="280" cy="280" r={o.r} stroke={o.c} strokeOpacity={0.55} strokeDasharray={o.dash || undefined} />
            {Array.from({ length: o.n }).map((_, k) => {
              const [x, y] = pt(280, 280, o.r, (360 / o.n) * k + i * 37);
              return k === 0 ? (
                <g key={k}>
                  <circle cx={x} cy={y} r="7" fill="var(--bg)" stroke={o.c} />
                  <circle cx={x} cy={y} r="2.5" fill={o.c} className="pulse" />
                </g>
              ) : (
                <rect key={k} x={x - 4} y={y - 4} width="8" height="8" fill="var(--bg)" stroke={o.c} transform={`rotate(45 ${x} ${y})`} />
              );
            })}
          </g>
        ))}
      </g>
      {/* axes */}
      <g className="ly">
        <path d="M280 20V540M20 280H540" stroke={L} strokeOpacity={0.5} />
        <path d="M96 96L464 464M464 96L96 464" stroke={L} strokeOpacity={0.25} strokeDasharray="2 8" />
        <circle cx="280" cy="280" r="62" stroke={A} strokeOpacity={0.5} />
      </g>
      {/* isometric core */}
      <g className="ly">
        <Cube cx={280} cy={280} r={46} c={A} />
        <Cube cx={280} cy={280} r={30} c={A2} o={0.9} />
        <path d="M280 226V334M233 253L327 307M233 307L327 253" stroke={A} strokeOpacity={0.35} />
      </g>
      {/* callouts */}
      <g className="ly">
        <path d="M430 120H500M430 120L400 150" stroke={A} />
        <text x="500" y="112" fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.1" textAnchor="end">NODE 01 · ORBIT A</text>
        <path d="M130 450H60M130 450L160 420" stroke={A2} />
        <text x="60" y="470" fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.1">CORE · 3 AXES</text>
      </g>
    </svg>
  );
}

/* ═══════ PAGE HEADER ART: one composition per page ═══════ */
export type PageArtVariant = "orbit" | "iso" | "nodes" | "ruler" | "radial" | "layers" | "contour" | "dots" | "arcs" | "waves";

export function PageArt({ variant = "orbit" }: { variant?: PageArtVariant }) {
  let body: ReactNode;
  switch (variant) {
    case "iso":
      body = (
        <>
          {[0, 1, 2].map((i) => (
            <Cube key={i} cx={260} cy={290 - i * 56} r={92 - i * 10} c={i === 1 ? A2 : A} o={1 - i * 0.18} />
          ))}
          <path d="M60 340L260 230L460 340M60 370L260 260L460 370" stroke={L} strokeOpacity={0.5} />
          <path d="M260 40V120" stroke={A} />
          <circle cx="260" cy="36" r="4" fill={A} />
        </>
      );
      break;
    case "nodes": {
      const R = rng(11);
      const pts = Array.from({ length: 14 }, () => [r2(60 + R() * 400), r2(40 + R() * 320)] as const);
      body = (
        <>
          {pts.map(([x, y], i) => {
            const [x2, y2] = pts[(i * 5 + 3) % pts.length];
            const [x3, y3] = pts[(i + 1) % pts.length];
            return <path key={i} d={`M${x} ${y}L${x2} ${y2}M${x} ${y}L${x3} ${y3}`} stroke={L} strokeOpacity={0.55} />;
          })}
          {pts.map(([x, y], i) => (i % 3 === 0 ? <circle key={i} cx={x} cy={y} r="6" fill="var(--bg)" stroke={A} /> : <rect key={i} x={x - 3.5} y={y - 3.5} width="7" height="7" fill={i % 3 === 1 ? A2 : "var(--bg)"} stroke={A2} transform={`rotate(45 ${x} ${y})`} />))}
        </>
      );
      break;
    }
    case "ruler":
      body = (
        <>
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={i}>
              <path d={`M${40 + i * 55} 60V${i % 2 ? 300 : 340}`} stroke={L} strokeOpacity={0.5} />
              <circle cx={40 + i * 55} cy={110 + ((i * 53) % 200)} r="5" fill="var(--bg)" stroke={i % 3 ? A : A2} />
            </g>
          ))}
          <path d="M40 60H480M40 380H480" stroke={A} />
          <path d={Array.from({ length: 45 }).map((_, i) => `M${40 + i * 10} 380v${i % 5 ? 6 : 14}`).join("")} stroke={L} />
          <path d={Array.from({ length: 45 }).map((_, i) => `M${40 + i * 10} 60v${i % 5 ? -6 : -14}`).join("")} stroke={L} />
        </>
      );
      break;
    case "radial": {
      body = (
        <>
          {Array.from({ length: 36 }).map((_, i) => {
            const [x1, y1] = pt(260, 200, 40, i * 10);
            const [x2, y2] = pt(260, 200, 70 + ((i * 37) % 120), i * 10);
            return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={i % 6 === 0 ? A : L} strokeOpacity={i % 6 === 0 ? 1 : 0.6} />;
          })}
          <circle cx="260" cy="200" r="38" stroke={A} />
          <circle cx="260" cy="200" r="190" stroke={L} strokeDasharray="2 8" />
          <circle cx="260" cy="200" r="120" stroke={A2} strokeOpacity={0.5} />
        </>
      );
      break;
    }
    case "layers":
      body = (
        <>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M260 ${100 + i * 52}L430 ${160 + i * 52}L260 ${220 + i * 52}L90 ${160 + i * 52}Z`} stroke={i % 2 ? A2 : A} fill={i % 2 ? A2 : A} fillOpacity={0.05 + i * 0.03} />
          ))}
          <path d="M260 100V316M90 160V316M430 160V316" stroke={L} strokeDasharray="2 6" strokeOpacity={0.6} />
        </>
      );
      break;
    case "contour":
      body = (
        <>
          {Array.from({ length: 11 }).map((_, i) => (
            <path key={i} d={blob(270, 200, 28 + i * 17, 5 + i * 1.3, 3, i * 0.35)} stroke={i % 5 === 0 ? A : L} strokeOpacity={i % 5 === 0 ? 0.95 : 0.7} />
          ))}
          <circle cx="270" cy="200" r="3" fill={A} />
        </>
      );
      break;
    case "dots":
      body = (
        <>
          {Array.from({ length: 11 }).map((_, y) =>
            Array.from({ length: 16 }).map((_, x) => {
              const d = Math.hypot(x - 8, y - 5);
              return <circle key={`${x}-${y}`} cx={30 + x * 30} cy={30 + y * 30} r={d < 3 ? 3.2 : d < 5.5 ? 2 : 1.1} fill={d < 3 ? A : d < 5.5 ? A2 : L} stroke="none" />;
            })
          )}
          <path d="M270 150V250M220 200H320" stroke={A} />
          <circle cx="270" cy="200" r="46" stroke={A} strokeDasharray="3 5" />
        </>
      );
      break;
    case "arcs":
      body = (
        <>
          {[40, 80, 120, 160, 200, 240].map((r, i) => (
            <path key={r} d={`M${60 + i * 6} 330A${r} ${r} 0 0 1 ${60 + i * 6 + r * 1.4} ${330 - r * 1.1}`} stroke={i % 2 ? A2 : A} strokeOpacity={0.9 - i * 0.1} strokeDasharray={i % 3 === 2 ? "3 6" : undefined} />
          ))}
          <circle cx="60" cy="330" r="6" fill="var(--bg)" stroke={A} />
          <circle cx="60" cy="330" r="2" fill={A} />
        </>
      );
      break;
    case "waves":
      body = (
        <>
          {Array.from({ length: 12 }).map((_, i) => {
            let d = "";
            for (let x = 0; x <= 480; x += 12) d += `${x ? "L" : "M"}${20 + x} ${r2(70 + i * 24 + Math.sin(x / 48 + i * 0.5) * (10 + i * 1.6))}`;
            return <path key={i} d={d} stroke={i % 4 === 0 ? A : L} strokeOpacity={i % 4 === 0 ? 1 : 0.7} />;
          })}
        </>
      );
      break;
    case "orbit":
    default:
      body = (
        <>
          {[60, 110, 160, 210].map((r, i) => (
            <circle key={r} cx="270" cy="200" r={r} stroke={i % 2 ? A2 : L} strokeDasharray={i === 2 ? "2 6" : undefined} />
          ))}
          <path d={ticks(270, 200, 210, 90, 10, 5, 5)} stroke={L} />
          {[[1, 60, 40], [2, 110, 200], [3, 160, 300], [4, 210, 120]].map(([k, r, a]) => {
            const [x, y] = pt(270, 200, r, a);
            return <circle key={k} cx={x} cy={y} r="6" fill="var(--bg)" stroke={A} />;
          })}
          <Cube cx={270} cy={200} r={26} c={A} />
        </>
      );
  }
  return (
    <div className="page-art" aria-hidden="true">
      <Svg vb="0 0 520 400">{body}</Svg>
    </div>
  );
}

/* ═══════ Themed motifs for the real events (picked from the slug) ═══════ */
function gearPath(cx: number, cy: number, r: number, teeth: number, rot = 0) {
  const inner = r * 0.8;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = rot + (360 / teeth) * i;
    const step = 360 / teeth;
    const pts = [
      pt(cx, cy, inner, a),
      pt(cx, cy, r, a + step * 0.12),
      pt(cx, cy, r, a + step * 0.42),
      pt(cx, cy, inner, a + step * 0.54),
    ];
    d += pts.map(([x, y], k) => `${i === 0 && k === 0 ? "M" : "L"}${x} ${y}`).join("");
  }
  return d + "Z";
}
export function Gear({ cx, cy, r, teeth = 12, rot = 0, c = A }: { cx: number; cy: number; r: number; teeth?: number; rot?: number; c?: string }) {
  return (
    <g stroke={c}>
      <path d={gearPath(cx, cy, r, teeth, rot)} fill={c} fillOpacity={0.08} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.5} strokeOpacity={0.7} />
      <circle cx={cx} cy={cy} r={r * 0.18} fill={c} fillOpacity={0.4} />
      <path d={Array.from({ length: 4 }).map((_, i) => { const [x, y] = pt(cx, cy, r * 0.5, i * 90 + rot); return `M${cx} ${cy}L${x} ${y}`; }).join("")} strokeOpacity={0.5} />
    </g>
  );
}

export type MotifKey = "truss" | "paper" | "cad" | "factory" | "code" | "gears" | "robot";
export function motifKey(seed: string): MotifKey | null {
  const s = seed.toLowerCase();
  if (s.includes("robo")) return "robot";
  if (s.includes("stick")) return "truss";
  if (s.includes("paper") || s.includes("project-pres")) return "paper";
  if (s.includes("cad")) return "cad";
  if (s.includes("meishu") || s.includes("production")) return "factory";
  if (s.includes("crack") || s.includes("track")) return "code";
  if (s.includes("gishnu") || s.includes("gear")) return "gears";
  return null;
}

function Motif({ k, c1, c2 }: { k: MotifKey; c1: string; c2: string }) {
  switch (k) {
    case "truss":
      return (
        <g stroke={c1}>
          <path d="M70 170H330M100 120H300" strokeWidth={1.4} />
          <path d="M70 170L100 120L130 170L160 120L190 170L220 120L250 170L280 120L310 170L330 170" stroke={c2} />
          <path d="M70 170l-14 24h28zM330 170l-14 24h28z" fill={c1} fillOpacity={0.12} />
          {[70, 130, 190, 250, 310].map((x) => <circle key={x} cx={x} cy={170} r={3.4} fill="var(--bg)" />)}
          {[100, 160, 220, 280].map((x) => <circle key={x} cx={x} cy={120} r={3.4} fill="var(--bg)" />)}
          <path d="M190 54V108M182 98l8 11 8-11" stroke={c2} strokeWidth={1.4} />
          <path d="M150 206H230M190 200V212" stroke="var(--muted)" strokeOpacity={0.7} />
        </g>
      );
    case "paper":
      return (
        <g stroke={c1}>
          <rect x="110" y="56" width="180" height="116" rx="3" fill={c1} fillOpacity={0.05} />
          <path d="M126 76H210M126 90H182" stroke={c2} strokeWidth={1.4} />
          <path d="M126 150V112M146 150V100M166 150V122M186 150V92" strokeWidth={5} strokeOpacity={0.55} strokeLinecap="round" />
          <path d="M214 150L234 124L252 134L274 100" stroke={c2} strokeWidth={1.4} />
          {[[214, 150], [234, 124], [252, 134], [274, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.8} fill="var(--bg)" stroke={c2} />)}
          <path d="M200 172V196M170 196H230" />
          <rect x="296" y="86" width="40" height="52" rx="2" strokeOpacity={0.6} />
          <path d="M304 100H328M304 110H322M304 120H326" strokeOpacity={0.6} />
        </g>
      );
    case "cad":
      return (
        <g>
          <Cube cx={200} cy={118} r={58} c={c1} />
          <path d="M200 118V176M200 118L150 89M200 118L250 89" stroke={c1} strokeDasharray="3 4" strokeOpacity={0.6} />
          <path d="M138 196H262M138 190V202M262 190V202" stroke={c2} />
          <text x="200" y="214" fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.2" textAnchor="middle">L = 124.00</text>
          <path d="M300 60l0 22l7-6l5 10l4-2l-5-10l9-1z" fill={c2} fillOpacity={0.5} stroke={c2} />
          <circle cx={112} cy={100} r={22} stroke={c2} strokeOpacity={0.5} strokeDasharray="2 5" />
        </g>
      );
    case "factory":
      return (
        <g stroke={c1}>
          <Gear cx={150} cy={104} r={44} teeth={14} c={c1} />
          <Gear cx={232} cy={86} r={26} teeth={9} rot={12} c={c2} />
          <path d="M60 184H340" strokeWidth={1.4} />
          <path d="M60 196H340" strokeOpacity={0.5} strokeDasharray="6 6" />
          {[84, 164, 244].map((x, i) => <rect key={x} x={x} y={162} width={22} height={22} fill={i === 1 ? c2 : c1} fillOpacity={0.2} stroke={i === 1 ? c2 : c1} />)}
          {[74, 134, 194, 254, 314].map((x) => <circle key={x} cx={x} cy={190} r={4} fill="var(--bg)" />)}
          <path d="M280 120V60H312V120" strokeOpacity={0.7} />
          <path d="M296 54c0-10 12-10 12-20" stroke={c2} strokeOpacity={0.5} />
        </g>
      );
    case "code":
      return (
        <g stroke={c1}>
          {[["07", 84], ["14", 124], ["22", 164], ["03", 204]].map(([t, x]) => (
            <g key={String(x)}>
              <rect x={Number(x)} y={56} width={32} height={34} rx="2" fill={c1} fillOpacity={0.07} />
              <text x={Number(x) + 16} y={78} fill={c1} stroke="none" fontFamily="var(--font-mono)" fontSize="13" textAnchor="middle">{t}</text>
            </g>
          ))}
          <path d="M250 73H300" strokeDasharray="3 4" />
          <rect x="304" y="56" width="32" height="34" rx="2" stroke={c2} strokeDasharray="3 3" />
          <text x="320" y="78" fill={c2} stroke="none" fontFamily="var(--font-mono)" fontSize="14" textAnchor="middle">?</text>
          <path d="M70 168C110 168 120 140 160 140S220 176 260 176S300 150 330 150" strokeWidth={5} strokeOpacity={0.25} strokeLinecap="round" />
          <path d="M70 168C110 168 120 140 160 140S220 176 260 176S300 150 330 150" stroke={c2} />
          <circle cx={118} cy={156} r={7} fill={c2} fillOpacity={0.4} stroke={c2} />
          <path d="M330 150v26h22v-26" strokeOpacity={0.8} />
        </g>
      );
    case "robot":
      return (
        <g>
          <path d="M60 196C110 196 116 150 168 150S238 196 290 196S330 170 348 170" strokeWidth={5} strokeOpacity={0.22} strokeLinecap="round" />
          <path d="M60 196C110 196 116 150 168 150S238 196 290 196S330 170 348 170" stroke={c2} strokeDasharray="1 7" strokeLinecap="round" />
          <rect x="150" y="88" width="76" height="52" rx="6" stroke={c1} />
          <rect x="164" y="100" width="48" height="14" rx="3" stroke={c1} strokeOpacity={0.7} />
          <circle cx="176" cy="107" r="3" fill={c2} stroke="none" />
          <circle cx="200" cy="107" r="3" fill={c2} stroke="none" />
          <path d="M188 88V74M182 74H194" stroke={c1} />
          <circle cx="164" cy="146" r="9" stroke={c1} />
          <circle cx="212" cy="146" r="9" stroke={c1} />
          <path d="M240 84C256 94 256 122 240 132M252 76C276 92 276 126 252 142" stroke={c2} strokeOpacity={0.7} />
          <rect x="296" y="120" width="26" height="26" rx="2" stroke={c2} strokeDasharray="3 3" />
        </g>
      );
    case "gears":
    default:
      return (
        <g>
          <Gear cx={162} cy={112} r={58} teeth={16} c={c1} />
          <Gear cx={254} cy={150} r={34} teeth={10} rot={14} c={c2} />
          <path d="M70 210H330" stroke="var(--muted)" strokeOpacity={0.5} strokeDasharray="2 5" />
          <circle cx={310} cy={70} r={20} stroke={c2} strokeOpacity={0.5} strokeDasharray="2 4" />
        </g>
      );
  }
}

/* ═══════ Unique generative graphic per event / workshop ═══════ */
export function isPlaceholderImage(src?: string): boolean {
  return !src || src.startsWith("/placeholders/");
}

export function EventArt({ seed, label }: { seed: string; label?: string }) {
  const h = hashSeed(seed);
  const R = rng(h);
  const variant = h % 4;
  const col = [A, A2, A3][(h >> 3) % 3];
  const c2 = col === A ? A2 : A;
  const motif = motifKey(seed);
  let body: ReactNode;
  if (motif) {
    body = (
      <>
        <circle cx="200" cy="125" r="110" stroke={L} strokeOpacity={0.6} strokeDasharray="1 6" />
        <circle cx="200" cy="125" r="78" stroke={L} strokeOpacity={0.4} />
        <Motif k={motif} c1={col} c2={c2} />
      </>
    );
  } else if (variant === 0) {
    // concentric orbital study
    const cx = 120 + R() * 160;
    const cy = 90 + R() * 70;
    body = (
      <>
        {[28, 54, 84, 120, 160].map((r, i) => (
          <circle key={r} cx={cx} cy={cy} r={r} stroke={i % 2 ? c2 : col} strokeOpacity={0.8 - i * 0.1} strokeDasharray={i === 3 ? "2 6" : undefined} />
        ))}
        <path d={ticks(cx, cy, 160, 72, 9, 4, 6)} stroke={L} />
        {[0, 1, 2].map((i) => {
          const [x, y] = pt(cx, cy, 54 + i * 30, R() * 360);
          return <circle key={i} cx={x} cy={y} r={5} fill="var(--bg)" stroke={col} />;
        })}
        <circle cx={cx} cy={cy} r="4" fill={col} />
      </>
    );
  } else if (variant === 1) {
    // isometric stack
    const n = 3 + Math.floor(R() * 3);
    body = (
      <>
        {Array.from({ length: n }).map((_, i) => (
          <Cube key={i} cx={96 + i * (210 / n) + R() * 14} cy={150 + ((i % 2) * 34 - 20) + R() * 18} r={34 + R() * 20} c={i % 2 ? c2 : col} o={0.95 - i * 0.07} />
        ))}
        <path d="M0 200L200 110L400 200M0 230L200 140L400 230" stroke={L} strokeOpacity={0.5} />
      </>
    );
  } else if (variant === 2) {
    // sunburst
    const cx = 80 + R() * 240;
    const cy = 200 + R() * 20;
    body = (
      <>
        {Array.from({ length: 44 }).map((_, i) => {
          const deg = -95 + i * (190 / 43);
          const [x1, y1] = pt(cx, cy, 26, deg);
          const [x2, y2] = pt(cx, cy, 70 + R() * 150, deg);
          return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={i % 7 === 0 ? col : L} strokeOpacity={i % 7 === 0 ? 1 : 0.65} />;
        })}
        <path d={`M${cx - 120} ${cy}A120 120 0 0 1 ${cx + 120} ${cy}`} stroke={c2} strokeOpacity={0.7} />
        <path d={`M${cx - 26} ${cy}A26 26 0 0 1 ${cx + 26} ${cy}Z`} stroke={col} fill={col} fillOpacity={0.2} />
      </>
    );
  } else {
    // contour field
    const cx = 100 + R() * 200;
    const cy = 80 + R() * 90;
    const k = 2 + Math.floor(R() * 3);
    body = (
      <>
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={blob(cx, cy, 14 + i * 16, 4 + i * 1.2, k, h % 7 + i * 0.3)} stroke={i % 4 === 0 ? col : L} strokeOpacity={i % 4 === 0 ? 1 : 0.75} />
        ))}
        <circle cx={cx} cy={cy} r="3" fill={c2} />
      </>
    );
  }
  return (
    <svg viewBox="0 0 400 250" className="art art-zoom" fill="none" strokeWidth={SW} role="img" aria-label={label ? `Decorative artwork for ${label}` : "Decorative artwork"} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="250" fill="var(--surface)" stroke="none" />
      <path d={Array.from({ length: 9 }).map((_, i) => `M${i * 50} 0V250`).join("") + Array.from({ length: 6 }).map((_, i) => `M0 ${i * 50}H400`).join("")} stroke="var(--line)" />
      <g>{body}</g>
      <path d="M14 14h12M14 14v12M386 236h-12M386 236v-12" stroke={col} />
      <text x="20" y="238" fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1.2">{`FIG. ${String((h % 90) + 10)}`}</text>
    </svg>
  );
}

/* ═══════ Geometric silhouette for people without a photo ═══════ */
export function AvatarArt({ seed, label }: { seed: string; label?: string }) {
  const h = hashSeed(seed);
  const col = [A, A2, A3][h % 3];
  return (
    <svg viewBox="0 0 100 100" className="art" fill="none" strokeWidth={SW} role="img" aria-label={label ? `Placeholder portrait for ${label}` : "Placeholder portrait"} preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="100" fill="var(--surface)" stroke="none" />
      <path d={Array.from({ length: 9 }).map((_, i) => `M${i * 12.5} 0V100M0 ${i * 12.5}H100`).join("")} stroke="var(--line)" />
      <circle cx="50" cy="42" r="31" stroke={L} strokeDasharray="1.5 4" />
      <circle cx="50" cy="38" r="14" stroke={col} fill={col} fillOpacity={0.14} />
      <path d="M20 100C20 74 34 62 50 62C66 62 80 74 80 100" stroke={col} fill={col} fillOpacity={0.08} />
      <path d="M50 62V100M36 66L50 80L64 66" stroke={L} />
      <path d="M8 8h8M8 8v8M92 92h-8M92 92v-8" stroke={col} />
    </svg>
  );
}

/* ═══════ Decorative registration cross ═══════ */
export function Crosshair({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke={A} strokeWidth="1" aria-hidden="true">
      <path d="M10 0V20M0 10H20" />
      <circle cx="10" cy="10" r="4" />
    </svg>
  );
}
