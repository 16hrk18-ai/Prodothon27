import Link from "next/link";
import type {
  AnnouncementItem,
  CategoryItem,
  EventItem,
  FaqItem,
  PersonItem,
  ScheduleItem,
  SponsorItem,
  WorkshopItem,
} from "@/domain/content";
import { formatDate, formatTime, tba, whenText } from "@/lib/format";
import { SampleBadge, isHttpUrl } from "@/design-system/ui";
import { SPONSOR_TIERS } from "@/domain/resources";
import { AvatarArt, EventArt, isPlaceholderImage } from "@/design-system/art";
import { EventMark } from "./eventParts";

/* Responsive image: lazy, async-decoded, fixed aspect box (no layout shift). */
export function Img({ src, alt, className = "media", w = 800, h = 500 }: { src?: string; alt: string; className?: string; w?: number; h?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src || "/placeholders/banner-1.svg"} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={className} />;
}

/** Event / workshop banner: the uploaded image when there is a real one, otherwise a unique generated artwork. */
export function Banner({ src, seed, name, decorative = false, className = "art-frame" }: { src?: string; seed: string; name: string; decorative?: boolean; className?: string }) {
  if (isPlaceholderImage(src)) {
    return (
      <div className={className}>
        <EventArt seed={seed} label={decorative ? undefined : name} />
      </div>
    );
  }
  return <Img src={src} alt={decorative ? "" : `Banner for ${name}`} className={decorative ? "media" : "media"} />;
}

/** Person portrait: the uploaded photo, otherwise a geometric placeholder portrait. */
export function Portrait({ src, seed, name }: { src?: string; seed: string; name: string }) {
  if (isPlaceholderImage(src)) {
    return (
      <div className="person-art">
        <AvatarArt seed={seed} label={name} />
      </div>
    );
  }
  return <Img src={src} alt={`Portrait of ${name}`} className="person-photo" w={400} h={400} />;
}

export function EventCard({ event, category }: { event: EventItem; category?: CategoryItem }) {
  return (
    <Link href={`/events/${event.slug}`} className="card-link h-full" aria-label={`${event.name} — view event details`}>
      <article className="panel h-full grid grid-rows-[auto_1fr]">
        <Banner src={event.banner} seed={event.slug || event.name} name={event.name} decorative />
        <div className="p-5 md:p-6 grid gap-3 content-start">
          <div className="flex flex-wrap items-center gap-3">
            <EventMark name={event.name} logo={event.logo} size={40} />
            {category ? <span className="tag">{category.name}</span> : null}
            <SampleBadge show={event.isPlaceholder} />
          </div>
          <h3 className="h3 card-title">{event.name}</h3>
          <p className="muted">{event.shortDescription}</p>
          <p className="text-sm font-semibold mt-1">
            {whenText(event.date, event.time, event.endTime)}
            {event.venue ? ` · ${event.venue}` : ""}
          </p>
        </div>
      </article>
    </Link>
  );
}

export function WorkshopCard({ w }: { w: WorkshopItem }) {
  return (
    <Link href={`/workshops/${w.slug}`} className="card-link h-full" aria-label={`${w.title} — view workshop details`}>
      <article className="panel h-full grid sm:grid-cols-[0.9fr_1.1fr]">
        <Banner src={w.banner} seed={w.slug || w.title} name={w.title} decorative className="art-frame !aspect-auto h-full min-h-[180px]" />
        <div className="p-5 md:p-6 grid gap-3 content-start">
          <div className="flex flex-wrap items-center gap-3">
            <EventMark name={w.title} logo={w.logo} size={40} />
            <SampleBadge show={w.isPlaceholder} />
          </div>
          <h3 className="h3 card-title">{w.title}</h3>
          <p className="muted">{w.shortDescription}</p>
          <p className="text-sm font-semibold">{whenText(w.date, w.time, w.endTime)}</p>
        </div>
      </article>
    </Link>
  );
}

export function PersonCard({ p, eventName }: { p: PersonItem; eventName?: string }) {
  return (
    <article className="grid gap-3 content-start">
      <Portrait src={p.photo} seed={p.id || p.name} name={p.name} />
      <div className="grid gap-1">
        <h3 className="h3">{p.name}</h3>
        <p className="font-semibold text-sm">
          {[p.designation, p.organisation].filter(Boolean).join(" · ") || "Details to be announced"}
        </p>
        {eventName ? <p className="tag w-fit mt-1">{eventName}</p> : null}
        {p.bio ? <p className="muted text-sm mt-2">{p.bio}</p> : null}
        <SampleBadge show={p.isPlaceholder} />
      </div>
    </article>
  );
}

export function SponsorGrid({ sponsors, compact = false }: { sponsors: SponsorItem[]; compact?: boolean }) {
  const tiers = SPONSOR_TIERS.filter((t) => sponsors.some((s) => s.tier === t));
  return (
    <div className="grid gap-10">
      {tiers.map((tier) => {
        const list = sponsors.filter((s) => s.tier === tier);
        const cols = tier === "Title" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-2" : tier === "Platinum" ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
        return (
          <section key={tier} aria-labelledby={`tier-${tier}`}>
            <h3 id={`tier-${tier}`} className="eyebrow mb-4">
              {tier} {tier === "Media Partner" ? "partners" : "sponsors"}
            </h3>
            <ul className={`grid gap-3 ${cols}`}>
              {list.map((s) => {
                const inner = (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.logo || "/placeholders/logo.svg"} alt={s.name} loading="lazy" decoding="async" width={320} height={140} />
                  </>
                );
                return (
                  <li key={s.id} className="relative">
                    {isHttpUrl(s.website) ? (
                      <a className="sponsor-tile" href={s.website} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} (opens in a new tab)`}>
                        {inner}
                      </a>
                    ) : (
                      <div className="sponsor-tile">{inner}</div>
                    )}
                    {!compact && s.isPlaceholder ? <span className="badge-sample absolute left-0 top-0">Sample</span> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function ScheduleRows({ items, events }: { items: ScheduleItem[]; events: EventItem[] }) {
  const byId = new Map(events.map((e) => [e.id, e]));
  return (
    <ol className="stat-row">
      {items.map((s) => {
        const ev = s.eventId ? byId.get(s.eventId) : undefined;
        const row = (
          <>
            <p className="num sched-time">
              {formatTime(s.startTime)}
              {s.endTime ? <span className="muted block text-sm tracking-normal font-sans font-medium mt-1">to {formatTime(s.endTime)}</span> : null}
            </p>
            <div className="grid gap-1">
              <p className="h3">{s.title}</p>
              <p className="muted text-sm">
                {[formatDate(s.date, { weekday: "short", day: "numeric", month: "short" }), s.venue].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 justify-end">
              {s.type ? <span className="tag">{s.type}</span> : null}
              <SampleBadge show={s.isPlaceholder} />
            </div>
          </>
        );
        return (
          <li key={s.id} className="border-b" style={{ borderColor: "var(--line)" }}>
            {ev ? (
              <Link href={`/events/${ev.slug}`} className="row-link !grid-cols-[110px_1fr_auto] sm:!grid-cols-[150px_1fr_auto]">
                {row}
              </Link>
            ) : (
              <div className="row-link !grid-cols-[110px_1fr_auto] sm:!grid-cols-[150px_1fr_auto]">{row}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function AnnouncementList({ items }: { items: AnnouncementItem[] }) {
  return (
    <ul className="stat-row">
      {items.map((a) => (
        <li key={a.id} className="py-6 border-b grid gap-2 md:grid-cols-[200px_1fr] md:gap-10" style={{ borderColor: "var(--line)" }}>
          <div className="flex flex-wrap items-start gap-2 content-start">
            <span className={`tag ${a.priority === "urgent" || a.priority === "high" ? "tag-accent" : ""}`}>{a.priority === "normal" || !a.priority ? a.category || "General" : `${a.priority} · ${a.category || "General"}`}</span>
            <SampleBadge show={a.isPlaceholder} />
          </div>
          <div className="grid gap-2">
            <h3 className="h3">{a.title}</h3>
            <p className="muted max-w-prose">{a.description}</p>
            {a.link ? (
              a.link.startsWith("/") ? (
                <Link href={a.link} className="link-arrow w-fit">
                  Read more <span aria-hidden="true">→</span>
                </Link>
              ) : isHttpUrl(a.link) ? (
                <a href={a.link} target="_blank" rel="noopener noreferrer" className="link-arrow w-fit">
                  Read more <span aria-hidden="true">→</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ items, query = "" }: { items: FaqItem[]; query?: string }) {
  return (
    <div className="stat-row">
      {items.map((f) => (
        <details key={f.id} className="faq" open={!!query}>
          <summary>
            <span>{f.question}</span>
          </summary>
          <div>
            <p>{f.answer}</p>
            {f.isPlaceholder ? <p className="mt-2"><SampleBadge show /></p> : null}
          </div>
        </details>
      ))}
    </div>
  );
}

export { tba };
