/**
 * Server-safe building blocks used by the event / workshop pages and the home page:
 * event mark (logo or generated monogram), round stepper, topic grid, scorecard,
 * people list, event directory, event strip and workshop spotlight.
 */
import Link from "next/link";
import { EventArt, Gear } from "@/design-system/art";
import { SampleBadge } from "@/design-system/ui";
import { type CategoryItem, type EventItem, type WorkshopItem } from "@/domain/content";
import { formatDate, splitLines, timeRange, tba } from "@/lib/format";

/* ── Event mark: the uploaded logo, otherwise a geometric monogram ── */
const SKIP = new Set(["the", "a", "an", "of", "and", "it!", "/"]);
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((w) => /^[a-z0-9]/i.test(w) && !SKIP.has(w.toLowerCase()));
  const picks = (words.length ? words : name.split(/\s+/)).slice(0, 2);
  return picks.map((w) => w.replace(/[^a-z0-9]/gi, "").charAt(0).toUpperCase()).join("") || "P";
}

export function EventMark({ name, logo, size = 56 }: { name: string; logo?: string; size?: number }) {
  if (logo) {
    return (
      <span className="event-mark has-logo" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt={`${name} logo`} loading="lazy" decoding="async" width={size} height={size} />
      </span>
    );
  }
  return (
    <span className="event-mark" style={{ width: size, height: size }} role="img" aria-label={`${name} emblem`}>
      <svg viewBox="0 0 64 64" fill="none" strokeWidth="1.2" aria-hidden="true">
        <polygon points="32,3 58,18 58,46 32,61 6,46 6,18" stroke="var(--accent)" fill="var(--accent)" fillOpacity="0.07" />
        <polygon points="32,10 52,21.5 52,42.5 32,54 12,42.5 12,21.5" stroke="var(--line-strong)" />
        <text x="32" y="33" textAnchor="middle" dominantBaseline="central" fill="var(--fg)" fontFamily="var(--font-display)" fontWeight="600" fontSize="17" letterSpacing="-0.5">
          {initialsOf(name)}
        </text>
      </svg>
    </span>
  );
}

/* ── Rounds ── */
export function RoundSteps({ text }: { text?: string }) {
  const blocks = (text ?? "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (!blocks.length) return null;
  return (
    <ol className="steps">
      {blocks.map((b, i) => {
        const [head, ...rest] = b.split("\n");
        return (
          <li key={i} className="step">
            <span className="step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="grid gap-2">
              <h3 className="h3">{head}</h3>
              {rest.length ? <p className="muted">{rest.join(" ")}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** "image | caption" lines → framed figures; a line with no image path becomes a small note. */
export function Figures({ text }: { text?: string }) {
  const rows = splitLines(text).map((l) => {
    const [a, ...r] = l.split("|").map((x) => x.trim());
    const cap = r.join(" | ");
    const isImg = /^(\/|https:\/\/)/.test(a) && !!cap;
    return { src: isImg ? a : "", caption: isImg ? cap : cap ? `${a}: ${cap}` : a };
  });
  const figs = rows.filter((r) => r.src);
  const notes = rows.filter((r) => !r.src);
  if (!rows.length) return null;
  return (
    <div className="grid gap-5">
      {figs.length ? (
        <div className="figure-grid">
          {figs.map((f) => (
            <figure key={f.src} className="figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.caption} loading="lazy" decoding="async" />
              <figcaption className="mono">{f.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
      {notes.map((n) => (
        <p key={n.caption} className="muted figure-note">{n.caption}</p>
      ))}
    </div>
  );
}

export function TopicGrid({ text }: { text?: string }) {
  const items = splitLines(text);
  if (!items.length) return null;
  return (
    <ul className="topic-grid">
      {items.map((t, i) => (
        <li key={t} className="topic">
          <span className="num idx-num">{String(i + 1).padStart(2, "0")}</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function Scorecard({ text }: { text?: string }) {
  const items = splitLines(text);
  if (!items.length) return null;
  return (
    <ul className="scorecard">
      {items.map((c) => {
        // "Label — detail" splits into a bold label + muted detail
        const [label, ...rest] = c.split(" — ");
        return (
          <li key={c}>
            <span className="tick" aria-hidden="true" />
            <span>
              <strong>{label}</strong>
              {rest.length ? <span className="muted"> — {rest.join(" — ")}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function PeoplePanel({ title, text }: { title: string; text?: string }) {
  const names = splitLines(text);
  if (!names.length) return null;
  return (
    <div className="panel-solid p-6 grid gap-3">
      <h2 className="eyebrow">{title}</h2>
      <ul className="grid gap-2">
        {names.map((n) => (
          <li key={n} className="flex items-center gap-3">
            <span className="person-dot" aria-hidden="true" />
            <span className="font-medium">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Home page: event directory grouped by day ── */
export function EventDirectory({ events, categories }: { events: EventItem[]; categories: CategoryItem[] }) {
  const cat = new Map(categories.map((c) => [c.id, c.name]));
  const days = Array.from(new Set(events.map((e) => e.date || ""))).sort((a, b) => (a || "9").localeCompare(b || "9"));
  return (
    <div className="grid gap-10">
      {days.map((day, di) => {
        const list = events.filter((e) => (e.date || "") === day).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
        return (
          <section key={day || "tba"} aria-labelledby={`dir-${di}`}>
            <div className="dir-day">
              <span className="dir-day-n">Day {String(di + 1).padStart(2, "0")}</span>
              <h3 id={`dir-${di}`} className="h3">{day ? formatDate(day, { weekday: "long", day: "numeric", month: "long" }) : "Date to be announced"}</h3>
              <span className="dir-day-rule" aria-hidden="true" />
              <span className="hud">{list.length} {list.length === 1 ? "event" : "events"}</span>
            </div>
            <ul className="dir-list">
              {list.map((e) => (
                <li key={e.id}>
                  <Link href={`/events/${e.slug}`} className="dir-row">
                    <EventMark name={e.name} logo={e.logo} size={48} />
                    <span className="dir-main">
                      <span className="dir-name">{e.name}</span>
                      <span className="dir-meta">
                        <span className="tag">{cat.get(e.categoryId) ?? "Event"}</span>
                        {e.teamSize ? <span>{e.teamSize}</span> : null}
                        {e.rounds ? <span>{e.rounds} {e.rounds === "1" ? "round" : "rounds"}</span> : null}
                      </span>
                    </span>
                    <span className="dir-time">{timeRange(e.time, e.endTime) || "Time TBA"}</span>
                    <span className="dir-go" aria-hidden="true">→</span>
                    <span className="sr-only">View event details</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ── Home page: slow strip of event names ── */
export function EventStrip({ events }: { events: EventItem[] }) {
  if (!events.length) return null;
  const items = (suffix: string, hidden?: boolean) =>
    events.map((e) => (
      <Link key={e.id + suffix} href={`/events/${e.slug}`} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden ? true : undefined} className="strip-item">
        <span className="strip-dot" aria-hidden="true" />
        {e.name}
      </Link>
    ));
  return (
    <div className="strip" aria-label="Events at Prodothon 2027">
      <div className="strip-track">
        <div className="strip-set">{items("a")}</div>
        <div className="strip-set" data-dup aria-hidden="true">{items("b", true)}</div>
      </div>
    </div>
  );
}

/* ── Home page: workshop spotlight with generated gear artwork ── */
export function WorkshopSpotlight({ w }: { w: WorkshopItem }) {
  return (
    <Link href={`/workshops/${w.slug}`} className="card-link spotlight" aria-label={`${w.title} — view workshop details`}>
      <div className="panel spot-panel">
        <div className="spot-art" aria-hidden="true">
          <svg viewBox="0 0 400 250" fill="none" strokeWidth="1" className="art" preserveAspectRatio="xMidYMid slice">
            <path d={Array.from({ length: 9 }).map((_, i) => `M${i * 50} 0V250`).join("") + Array.from({ length: 6 }).map((_, i) => `M0 ${i * 50}H400`).join("")} stroke="var(--line)" />
            <g className="spin-gear"><Gear cx={150} cy={125} r={78} teeth={18} c="var(--accent)" /></g>
            <g className="spin-gear rev"><Gear cx={285} cy={178} r={44} teeth={10} rot={10} c="var(--accent-2)" /></g>
          </svg>
        </div>
        <div className="spot-body">
          <span className="eyebrow">Industry workshop</span>
          <h3 className="h2 card-title">{w.title}</h3>
          <p className="muted">{w.shortDescription}</p>
          <dl className="spot-facts">
            <div><dt>When</dt><dd>{[w.date ? formatDate(w.date, { day: "numeric", month: "short", year: "numeric" }) : "", timeRange(w.time, w.endTime)].filter(Boolean).join(" · ") || "To be announced"}</dd></div>
            <div><dt>Speakers</dt><dd>{tba(w.instructor)}</dd></div>
            {w.expectedParticipants ? <div><dt>Seats</dt><dd>{w.expectedParticipants}</dd></div> : null}
          </dl>
          <span className="link-arrow w-fit">Workshop details <span aria-hidden="true">→</span></span>
          <SampleBadge show={w.isPlaceholder} />
        </div>
      </div>
    </Link>
  );
}

/** Used by cards when a seeded banner is only a placeholder: unique themed artwork. */
export { EventArt };
