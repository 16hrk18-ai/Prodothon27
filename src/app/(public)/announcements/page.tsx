import type { Metadata } from "next";
import { PageHero, EmptyState } from "@/design-system/ui";
import { AnnouncementList } from "@/components/public/blocks";
import { listActiveAnnouncements } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Announcements", description: "Latest news and announcements for Prodothon 2027." };

export default async function AnnouncementsPage() {
  const items = await listActiveAnnouncements();
  return (
    <>
      <PageHero art="waves" eyebrow="Announcements" title="Latest news" />
      <section className="section-tight">
        <div className="wrap">
          {items.length === 0 ? <EmptyState title="No announcements right now">New announcements appear here once published.</EmptyState> : <AnnouncementList items={items} />}
        </div>
      </section>
    </>
  );
}
