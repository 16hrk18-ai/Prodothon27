import type { Metadata } from "next";
import { PageHero } from "@/design-system/ui";
import { PeopleExplorer } from "@/components/public/PeopleExplorer";
import { listPublished, type EventItem, type PersonItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Speakers & Judges", description: "Meet the speakers and judges of Prodothon 2027." };

export default async function SpeakersPage() {
  const [speakers, judges, events] = await Promise.all([
    listPublished<PersonItem>("speakers"),
    listPublished<PersonItem>("judges"),
    listPublished<EventItem>("events"),
  ]);
  return (
    <>
      <PageHero art="radial" eyebrow="Speakers & judges" title="The people on stage">
        Profiles are placeholders until the organisers confirm official details.
      </PageHero>
      <section className="section-tight">
        <div className="wrap">
          <PeopleExplorer speakers={speakers} judges={judges} events={events} />
        </div>
      </section>
    </>
  );
}
