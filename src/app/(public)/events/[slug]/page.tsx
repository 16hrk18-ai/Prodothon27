import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Banner, ScheduleRows } from "@/components/public/blocks";
import { EventMark, Figures, PeoplePanel, RoundSteps, Scorecard, TopicGrid } from "@/components/public/eventParts";
import { ShareButton } from "@/components/public/ShareButton";
import { Reveal } from "@/design-system/Reveal";
import { SampleBadge, isHttpUrl } from "@/design-system/ui";
import {
  getBySlug,
  getSettings,
  legacySlugTarget,
  listPublished,
  splitLines,
  type CategoryItem,
  type EventItem,
  type PersonItem,
  type ScheduleItem,
} from "@/domain/content";
import { formatDate, isPlaceholderUrl, tba, timeRange } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const e = await getBySlug<EventItem>("events", params.slug);
  if (!e) return { title: "Event not found" };
  return {
    title: e.name,
    description: e.shortDescription,
    openGraph: { title: e.name, description: e.shortDescription, images: e.banner ? [{ url: e.banner }] : undefined },
  };
}

export default async function EventPage({ params }: { params: { slug: string } }) {
  const e = await getBySlug<EventItem>("events", params.slug);
  if (!e) {
    const target = legacySlugTarget("events", params.slug);
    if (target) permanentRedirect(`/events/${target}`);
    notFound();
  }
  const [categories, schedule, speakers, judges, settings, allEvents] = await Promise.all([
    listPublished<CategoryItem>("categories"),
    listPublished<ScheduleItem>("schedule"),
    listPublished<PersonItem>("speakers"),
    listPublished<PersonItem>("judges"),
    getSettings(),
    listPublished<EventItem>("events"),
  ]);
  const cat = categories.find((c) => c.id === e.categoryId);
  const sessions = schedule.filter((s) => s.eventId === e.id).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const people = [...speakers.map((p) => ({ p, kind: "Speaker" })), ...judges.map((p) => ({ p, kind: "Judge" }))].filter(({ p }) => p.eventId === e.id);
  const rules = splitLines(e.rules);
  const canRegister = isHttpUrl(e.registrationUrl);
  const others = allEvents.filter((x) => x.id !== e.id).slice(0, 4);

  const facts: [string, string][] = [
    ["Date", e.date ? formatDate(e.date) : "To be announced"],
    ["Time", timeRange(e.time, e.endTime) || "To be announced"],
    ["Venue", tba(e.venue)],
    ["Team size", tba(e.teamSize)],
  ];
  const facts2: [string, string][] = [];
  if (e.rounds) facts2.push(["Rounds", e.rounds]);
  if (e.expectedParticipants) facts2.push(["Expected participants", e.expectedParticipants]);
  if (e.eligibility) facts2.push(["Open to", e.eligibility]);

  const RegisterButton = ({ className = "" }: { className?: string }) =>
    canRegister ? (
      <a href={e.registrationUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${className}`}>
        Register for this event <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens the registration form in a new tab)</span>
      </a>
    ) : (
      <span className={`btn ${className}`} aria-disabled="true">
        Registration link coming soon
      </span>
    );

  return (
    <>
      <header className="page-hero" style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="wrap pt-10 md:pt-16 pb-10 grid gap-8 relative">
          <nav aria-label="Breadcrumb" className="text-sm">
            <Link href="/events" className="u-link">← All events</Link>
          </nav>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="grid gap-5">
              <div className="head-mark">
                <EventMark name={e.name} logo={e.logo} size={64} />
                <div className="flex flex-wrap gap-2 items-center">
                  {cat ? <Link href={`/events?category=${cat.slug}`} className="tag">{cat.name}</Link> : null}
                  <SampleBadge show={e.isPlaceholder} />
                </div>
              </div>
              <h1 className="h1">{e.name}</h1>
              <p className="lead">{e.shortDescription}</p>
              <div className="flex flex-wrap gap-3">
                <RegisterButton />
                <ShareButton title={e.name} text={e.shortDescription} />
              </div>
              {canRegister && isPlaceholderUrl(e.registrationUrl) ? (
                <p className="help">Sample link — it will be replaced with the official registration form before registrations open.</p>
              ) : null}
              {settings.registrationOpen === false ? <p className="help">Registrations are not open yet.</p> : null}
            </div>
            <div className="panel overflow-hidden"><Banner src={e.banner} seed={e.slug || e.name} name={e.name} /></div>
          </div>
        </div>
      </header>

      <section className="section-tight">
        <div className="wrap">
          <dl className="facts-2 border-t" style={{ borderColor: "var(--line-strong)" }}>
            {facts.map(([k, v]) => (
              <div key={k} className="fact">
                <dt className="eyebrow">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {facts2.length ? (
            <dl className="facts-2">
              {facts2.map(([k, v]) => (
                <div key={k} className="fact">
                  <dt className="eyebrow">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      <section className="section-tight pb-24">
        <div className="wrap grid gap-14 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="grid gap-14">
            <div className="grid gap-4 prose-lines">
              <h2 className="h2">About this event</h2>
              {(e.fullDescription || e.shortDescription).split(/\n{2,}/).map((p, i) => (
                <p key={i} className="text-lg">{p}</p>
              ))}
            </div>

            {e.roundDetails ? (
              <Reveal>
                <div className="grid gap-6">
                  <h2 className="h2">{e.rounds && e.rounds !== "1" ? "Rounds" : "Format"}</h2>
                  <RoundSteps text={e.roundDetails} />
                </div>
              </Reveal>
            ) : null}

            {e.figures ? (
              <Reveal>
                <div className="grid gap-5">
                  <h2 className="h2">Sample arena &amp; figures</h2>
                  <Figures text={e.figures} />
                </div>
              </Reveal>
            ) : null}

            {e.topics ? (
              <Reveal>
                <div className="grid gap-5">
                  <h2 className="h2">Suggested topics</h2>
                  <TopicGrid text={e.topics} />
                </div>
              </Reveal>
            ) : null}

            <div className="grid gap-4">
              <h2 className="h2">Rules & guidelines</h2>
              {rules.length ? (
                <ol className="grid gap-3">
                  {rules.map((r, i) => (
                    <li key={i} className="grid grid-cols-[48px_1fr] gap-3 border-b pb-3" style={{ borderColor: "var(--line)" }}>
                      <span className="num idx-num">{String(i + 1).padStart(2, "0")}</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted">Rules will be published soon.</p>
              )}
            </div>

            {e.evaluationCriteria ? (
              <Reveal>
                <div className="grid gap-5">
                  <h2 className="h2">How it is judged</h2>
                  <Scorecard text={e.evaluationCriteria} />
                </div>
              </Reveal>
            ) : null}

            {sessions.length > 0 ? (
              <div className="grid gap-4">
                <h2 className="h2">Schedule</h2>
                <ScheduleRows items={sessions} events={[e]} />
              </div>
            ) : null}

            {people.length > 0 ? (
              <div className="grid gap-4">
                <h2 className="h2">Speakers & judges</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {people.map(({ p, kind }) => (
                    <li key={p.id} className="panel p-4">
                      <p className="tag w-fit mb-2">{kind}</p>
                      <p className="h3">{p.name}</p>
                      <p className="muted text-sm">{[p.designation, p.organisation].filter(Boolean).join(" · ")}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="grid gap-6 content-start lg:sticky lg:top-28 self-start" aria-label="People and contact">
            <PeoplePanel title="Faculty guides" text={e.facultyGuides} />
            <PeoplePanel title="Student coordinators" text={e.studentCoordinators} />
            <div className="panel-solid p-6 grid gap-2">
              <h2 className="eyebrow">Questions?</h2>
              {e.coordinatorName ? <p className="font-medium">{e.coordinatorName}</p> : null}
              {e.coordinatorEmail ? <a className="u-link w-fit" href={`mailto:${e.coordinatorEmail}`}>{e.coordinatorEmail}</a> : null}
              {e.coordinatorPhone ? <a className="w-fit" href={`tel:${e.coordinatorPhone.replace(/\s/g, "")}`}>{e.coordinatorPhone}</a> : null}
              {!e.coordinatorEmail && !e.coordinatorPhone ? <Link href="/contact" className="u-link w-fit">Use the contact form</Link> : null}
            </div>
            <div className="grid gap-3">
              <RegisterButton className="w-full" />
              <ShareButton title={e.name} text={e.shortDescription} />
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 ? (
        <section className="section-tight surface" aria-labelledby="more-title">
          <div className="wrap grid gap-6">
            <h2 id="more-title" className="h2">More events</h2>
            <ul className="other-events">
              {others.map((o) => (
                <li key={o.id}>
                  <Link href={`/events/${o.slug}`} className="card-link h-full">
                    <div className="panel other-ev">
                      <EventMark name={o.name} logo={o.logo} size={44} />
                      <p className="h3 card-title">{o.name}</p>
                      <p className="hud">{[o.date ? formatDate(o.date, { day: "numeric", month: "short" }) : "", timeRange(o.time, o.endTime)].filter(Boolean).join(" · ") || "Date to be announced"}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
