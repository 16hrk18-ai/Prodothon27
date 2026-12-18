import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Banner } from "@/components/public/blocks";
import { EventMark, PeoplePanel } from "@/components/public/eventParts";
import { ShareButton } from "@/components/public/ShareButton";
import { SampleBadge, isHttpUrl } from "@/design-system/ui";
import { getBySlug, legacySlugTarget, listPublished, type EventItem, type WorkshopItem } from "@/domain/content";
import { formatDate, isPlaceholderUrl, tba, timeRange } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const w = await getBySlug<WorkshopItem>("workshops", params.slug);
  return w ? { title: w.title, description: w.shortDescription } : { title: "Workshop not found" };
}

export default async function WorkshopPage({ params }: { params: { slug: string } }) {
  const w = await getBySlug<WorkshopItem>("workshops", params.slug);
  if (!w) {
    const target = legacySlugTarget("workshops", params.slug);
    if (target) permanentRedirect(`/workshops/${target}`);
    notFound();
  }
  const events = await listPublished<EventItem>("events");
  const related = events.find((e) => e.id === w.eventId);
  const canRegister = isHttpUrl(w.registrationUrl);
  return (
    <>
      <header className="border-b" style={{ borderColor: "var(--line)" }}>
        <div className="wrap pt-10 md:pt-16 pb-10 grid gap-8">
          <nav aria-label="Breadcrumb" className="text-sm"><Link href="/workshops" className="u-link">← All workshops</Link></nav>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="grid gap-5">
              <div className="head-mark">
                <EventMark name={w.title} logo={w.logo} size={64} />
                <SampleBadge show={w.isPlaceholder} />
              </div>
              <h1 className="h1">{w.title}</h1>
              <p className="lead">{w.shortDescription}</p>
              <div className="flex flex-wrap gap-3">
                {canRegister ? (
                  <a href={w.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    Register for this workshop <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="btn" aria-disabled="true">Registration link coming soon</span>
                )}
                <ShareButton title={w.title} text={w.shortDescription} />
              </div>
              {isPlaceholderUrl(w.registrationUrl) ? <p className="help">Sample link — to be replaced with the official form.</p> : null}
            </div>
            <div className="panel overflow-hidden"><Banner src={w.banner} seed={w.slug || w.title} name={w.title} /></div>
          </div>
        </div>
      </header>
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="grid gap-12">
            <div className="grid gap-4 prose-lines">
              <h2 className="h2">About this workshop</h2>
              {(w.fullDescription || w.shortDescription).split(/\n{2,}/).map((p, i) => <p key={i} className="text-lg">{p}</p>)}
            </div>
            {w.aboutCompany ? (
              <div className="panel p-6 md:p-8 grid gap-4 prose-lines">
                <span className="eyebrow">About the company</span>
                {w.aboutCompany.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            ) : null}
          </div>
          <div className="grid gap-6 content-start">
          <dl className="panel-solid p-6 grid gap-4 content-start">
            {[
              ["Speakers", tba(w.instructor)],
              ["Date", w.date ? formatDate(w.date) : "To be announced"],
              ["Time", timeRange(w.time, w.endTime) || "To be announced"],
              ["Venue", tba(w.venue)],
              ...(w.expectedParticipants ? [["Expected participants", w.expectedParticipants]] : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow">{k}</dt>
                <dd className="font-semibold mt-1">{v}</dd>
              </div>
            ))}
            {related ? (
              <div>
                <dt className="eyebrow">Related event</dt>
                <dd className="mt-1"><Link className="u-link font-semibold" href={`/events/${related.slug}`}>{related.name}</Link></dd>
              </div>
            ) : null}
          </dl>
          <PeoplePanel title="Student coordinators" text={w.studentCoordinators} />
          </div>
        </div>
      </section>
    </>
  );
}
