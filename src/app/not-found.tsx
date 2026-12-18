import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { NotFoundView } from "@/components/public/NotFoundView";
import { getBrochure, getSettings, listPublished, type EventItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Page not found" };

/** Root 404 (unmatched URLs) — renders its own chrome because it sits outside the (public) layout. */
export default async function RootNotFound() {
  const [settings, brochure, events] = await Promise.all([getSettings(), getBrochure(), listPublished<EventItem>("events").catch(() => [])]);
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <NotFoundView events={events.map((e) => ({ href: `/events/${e.slug}`, label: e.name }))} />
      </main>
      <Footer settings={settings} brochure={brochure} />
    </>
  );
}
