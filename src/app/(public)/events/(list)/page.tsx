import type { Metadata } from "next";
import { PageHero } from "@/design-system/ui";
import { EventExplorer } from "@/components/public/EventExplorer";
import { listPublished, type CategoryItem, type EventItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Events", description: "Browse every Prodothon 2027 event, filter by category and register." };

export default async function EventsPage({ searchParams }: { searchParams: { category?: string } }) {
  const [events, categories] = await Promise.all([listPublished<EventItem>("events"), listPublished<CategoryItem>("categories")]);
  return (
    <>
      <PageHero art="orbit" eyebrow="Events" title="Choose your challenge">
        Every event has its own page and its own registration form. Search, filter by category and register where you want to compete.
      </PageHero>
      <section className="section-tight">
        <div className="wrap">
          <EventExplorer events={events} categories={categories} initialCategory={searchParams.category} />
        </div>
      </section>
    </>
  );
}
