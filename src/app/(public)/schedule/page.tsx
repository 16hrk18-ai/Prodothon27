import type { Metadata } from "next";
import { PageHero, EmptyState } from "@/design-system/ui";
import { ScheduleExplorer } from "@/components/public/ScheduleExplorer";
import { listPublished, type CategoryItem, type EventItem, type ScheduleItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Schedule", description: "The Prodothon 2027 timetable: filter by day, type and category." };

export default async function SchedulePage() {
  const [items, events, categories] = await Promise.all([
    listPublished<ScheduleItem>("schedule"),
    listPublished<EventItem>("events"),
    listPublished<CategoryItem>("categories"),
  ]);
  return (
    <>
      <PageHero art="ruler" eyebrow="Schedule" title="The timetable">
        Filter by day, type or category. Select an event to open its page.
      </PageHero>
      <section className="section-tight">
        <div className="wrap grid gap-6">
          {items.some((i) => i.isPlaceholder) ? (
            <p className="panel-solid p-4 text-sm font-semibold" role="note">
              Sample timetable: dates, times and venues are placeholders until the organisers confirm the official schedule.
            </p>
          ) : null}
          {items.length === 0 ? (
            <EmptyState title="The schedule isn’t published yet">Check back soon.</EmptyState>
          ) : (
            <ScheduleExplorer items={items} events={events} categories={categories} />
          )}
        </div>
      </section>
    </>
  );
}
