import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/public/Hero";
import { Countdown } from "@/components/public/Countdown";
import { Timeline } from "@/components/public/Timeline";
import { Gallery } from "@/components/public/Gallery";
import { FaqList, EventCard, WorkshopCard, PersonCard, SponsorGrid } from "@/components/public/blocks";
import { SectionHead, StatPanel } from "@/design-system/ui";
import {
  getSettings,
  listPublished,
  type CategoryItem,
  type EditionItem,
  type EventItem,
  type FaqItem,
  type GalleryItem,
  type PersonItem,
  type ScheduleItem,
  type SponsorItem,
  type WorkshopItem,
} from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Prodothon 2027",
  description: "Prodothon 2027 — innovation, creativity and ambition at PSG College of Technology.",
};

export default async function HomePage() {
  const [settings, events, categories, schedule, speakers, judges, workshops, sponsors, editions, gallery, faqs] =
    await Promise.all([
      getSettings(),
      listPublished<EventItem>("events"),
      listPublished<CategoryItem>("categories"),
      listPublished<ScheduleItem>("schedule"),
      listPublished<PersonItem>("speakers"),
      listPublished<PersonItem>("judges"),
      listPublished<WorkshopItem>("workshops"),
      listPublished<SponsorItem>("sponsors"),
      listPublished<EditionItem>("editions"),
      listPublished<GalleryItem>("gallery"),
      listPublished<FaqItem>("faqs"),
    ]);

  const featured = events.filter((event) => event.featured).slice(0, 6);
  const radarEvents = events.map((event) => ({
    id: event.id,
    name: event.name,
    slug: event.slug,
    date: event.date,
    time: event.time,
    endTime: event.endTime,
  }));

  return (
    <>
      <Hero
        tagline={settings.tagline || "Beyond the ordinary."}
        subline={settings.heroSubline || ""}
        datesText={settings.eventDatesText || ""}
        venueText={settings.venueText || ""}
        registrationOpen={!!settings.registrationOpen}
        radarEvents={radarEvents}
      />

      <section id="countdown" className="section-tight surface" aria-label="Event countdown">
        <div className="wrap grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-stretch">
          <Countdown target={settings.countdownTarget} isPlaceholder={settings.countdownIsPlaceholder} />
          <div className="stat-grid" aria-label="Live site metrics">
            <StatPanel value={events.length} label="Events" note="Published programme" />
            <StatPanel value={workshops.length} label="Workshops" note="Hands-on sessions" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-title">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHead eyebrow="About Prodothon" title={<span id="about-title">Built to move ideas forward</span>} />
          <div className="grid gap-5 prose-lines">
            <p className="lead">{settings.aboutText || "Details about Prodothon 2027 will be published soon."}</p>
            {settings.vision ? (
              <div className="panel p-6">
                <p className="eyebrow mb-2">Vision</p>
                <p>{settings.vision}</p>
              </div>
            ) : null}
            {settings.mission ? (
              <div className="panel p-6">
                <p className="eyebrow mb-2">Mission</p>
                <p>{settings.mission}</p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section surface" aria-labelledby="feat-title">
        <div className="wrap grid gap-8">
          <SectionHead
            eyebrow="Programme"
            title={<span id="feat-title">Featured events</span>}
            action={{ href: "/events", label: "View all events" }}
          />
          {featured.length ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((event) => (
                <EventCard key={event.id} event={event} category={categories.find((category) => category.id === event.categoryId)} />
              ))}
            </div>
          ) : (
            <p className="muted">The event programme will appear here when published.</p>
          )}
        </div>
      </section>

      {workshops.length ? (
        <section className="section" aria-labelledby="workshop-title">
          <div className="wrap grid gap-8">
            <SectionHead
              eyebrow="Workshops"
              title={<span id="workshop-title">Learn by doing</span>}
              action={{ href: "/workshops", label: "View all workshops" }}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              {workshops.slice(0, 4).map((workshop) => <WorkshopCard key={workshop.id} w={workshop} />)}
            </div>
          </div>
        </section>
      ) : null}

      {schedule.length ? (
        <section className="section-tight surface" aria-labelledby="sch-title">
          <div className="wrap grid gap-8">
            <SectionHead eyebrow="Schedule" title={<span id="sch-title">Two days, one clear path</span>} action={{ href: "/schedule", label: "Open timetable" }} />
            <Timeline items={schedule} events={events} />
          </div>
        </section>
      ) : null}

      {speakers.length || judges.length ? (
        <section className="section" aria-labelledby="people-title">
          <div className="wrap grid gap-8">
            <SectionHead eyebrow="Voices" title={<span id="people-title">Speakers & judges</span>} action={{ href: "/speakers", label: "Meet the people" }} />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[...speakers, ...judges].slice(0, 4).map((person) => (
                <PersonCard key={person.id} p={person} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {sponsors.length ? (
        <section className="section-tight surface" aria-labelledby="sponsors-title">
          <div className="wrap grid gap-8">
            <SectionHead eyebrow="Partners" title={<span id="sponsors-title">Supporting organisations</span>} action={{ href: "/sponsors", label: "View sponsors" }} />
            <SponsorGrid sponsors={sponsors} compact />
          </div>
        </section>
      ) : null}

      {editions.length || gallery.length ? (
        <section className="section" aria-labelledby="archive-title">
          <div className="wrap grid gap-10">
            <SectionHead eyebrow="Archive" title={<span id="archive-title">Previous editions</span>} action={{ href: "/editions", label: "Explore the archive" }} />
            {gallery.length ? <Gallery items={gallery.slice(0, 8)} editions={editions} /> : null}
          </div>
        </section>
      ) : null}

      {faqs.length ? (
        <section className="section-tight surface" aria-labelledby="faq-title">
          <div className="wrap grid gap-8">
            <SectionHead eyebrow="FAQ" title={<span id="faq-title">Quick answers</span>} action={{ href: "/faqs", label: "Browse all FAQs" }} />
            <FaqList items={faqs.slice(0, 6)} />
          </div>
        </section>
      ) : null}

      <section className="section-tight" aria-labelledby="cta-title">
        <div className="wrap panel-solid p-8 md:p-12 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="grid gap-3">
            <span className="eyebrow">Get involved</span>
            <h2 id="cta-title" className="h2">{settings.ctaTitle || "Ready to go beyond the ordinary?"}</h2>
            <p className="lead">{settings.ctaText || "Explore the events and choose the programme that interests you."}</p>
          </div>
          <Link href="/events" className="btn btn-primary w-fit">
            Explore events <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
