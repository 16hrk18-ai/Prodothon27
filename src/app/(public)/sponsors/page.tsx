import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, EmptyState } from "@/design-system/ui";
import { SponsorGrid } from "@/components/public/blocks";
import { listPublished, type SponsorItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sponsors", description: "The organisations supporting Prodothon 2027." };

export default async function SponsorsPage() {
  const sponsors = await listPublished<SponsorItem>("sponsors");
  return (
    <>
      <PageHero art="layers" eyebrow="Sponsors" title="Backed by believers">
        Thank you to the organisations that make Prodothon possible.
      </PageHero>
      <section className="section-tight">
        <div className="wrap grid gap-12">
          {sponsors.length === 0 ? <EmptyState title="Sponsors to be announced">Sponsor logos will appear here.</EmptyState> : <SponsorGrid sponsors={sponsors} />}
          <div className="panel-solid p-8 grid gap-3 justify-items-start">
            <h2 className="h3">Interested in sponsoring?</h2>
            <p className="muted">Get in touch with the organising team to discuss partnership options.</p>
            <Link href="/contact" className="btn btn-primary">Contact us →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
