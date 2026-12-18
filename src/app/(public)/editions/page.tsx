import type { Metadata } from "next";
import { PageHero, EmptyState, SampleBadge, isHttpUrl } from "@/design-system/ui";
import { Img } from "@/components/public/blocks";
import { Gallery } from "@/components/public/Gallery";
import { listPublished, splitLines, type EditionItem, type GalleryItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Previous Editions", description: "Highlights and photos from earlier editions of Prodothon." };

export default async function EditionsPage() {
  const [editions, gallery] = await Promise.all([listPublished<EditionItem>("editions"), listPublished<GalleryItem>("gallery")]);
  return (
    <>
      <PageHero art="contour" eyebrow="Previous editions" title="Where we’ve been">
        Highlights and photos from earlier years. Only organiser-supplied facts appear here.
      </PageHero>
      <section className="section-tight">
        <div className="wrap grid gap-16">
          {editions.length === 0 ? (
            <EmptyState title="Archive coming soon">Previous editions will be listed here.</EmptyState>
          ) : (
            editions.map((ed) => {
              const hl = splitLines(ed.highlights);
              return (
                <article key={ed.id} className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] border-t-2 pt-8" style={{ borderColor: "var(--fg)" }}>
                  <Img src={ed.cover} alt={`${ed.title} cover`} />
                  <div className="grid gap-4 content-start">
                    <p className="num year-num">{ed.year}</p>
                    <h2 className="h2">{ed.title}</h2>
                    <SampleBadge show={ed.isPlaceholder} />
                    <p className="lead" style={{ color: "var(--fg)" }}>{ed.summary}</p>
                    {hl.length ? (
                      <ul className="grid gap-2 list-disc pl-5">
                        {hl.map((h, i) => <li key={i}>{h}</li>)}
                      </ul>
                    ) : null}
                    {isHttpUrl(ed.link) ? (
                      <a className="link-arrow w-fit" href={ed.link} target="_blank" rel="noopener noreferrer">
                        Visit archive <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}
          <section aria-labelledby="gal" className="grid gap-6">
            <h2 id="gal" className="h2">Gallery</h2>
            <Gallery items={gallery} editions={editions} />
          </section>
        </div>
      </section>
    </>
  );
}
