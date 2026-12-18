import type { Metadata } from "next";
import { PageHero } from "@/design-system/ui";
import { FaqExplorer } from "@/components/public/FaqExplorer";
import { listPublished, type FaqItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "FAQs", description: "Frequently asked questions about Prodothon 2027." };

export default async function FaqsPage() {
  const faqs = await listPublished<FaqItem>("faqs");
  return (
    <>
      <PageHero art="dots" eyebrow="FAQs" title="Questions, answered" />
      <section className="section-tight">
        <div className="wrap max-w-5xl mx-0 lg:mx-auto">
          <FaqExplorer faqs={faqs} />
        </div>
      </section>
    </>
  );
}
