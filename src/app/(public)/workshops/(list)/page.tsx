import type { Metadata } from "next";
import { PageHero, EmptyState } from "@/design-system/ui";
import { WorkshopCard } from "@/components/public/blocks";
import { listPublished, type WorkshopItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workshops", description: "Hands-on workshops at Prodothon 2027." };

export default async function WorkshopsPage() {
  const workshops = await listPublished<WorkshopItem>("workshops");
  return (
    <>
      <PageHero art="nodes" eyebrow="Workshops" title="Learn by doing">
        Practical sessions run alongside the main events. Each workshop has its own details and registration link.
      </PageHero>
      <section className="section-tight">
        <div className="wrap">
          {workshops.length === 0 ? (
            <EmptyState title="Workshops to be announced">Check back soon — workshops will be listed here.</EmptyState>
          ) : (
            <ul className="grid gap-6 lg:grid-cols-2">
              {workshops.map((w) => (
                <li key={w.id}>
                  <WorkshopCard w={w} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
