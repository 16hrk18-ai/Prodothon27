import { NotFoundView } from "@/components/public/NotFoundView";
import { listPublished, type EventItem } from "@/domain/content";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  const events = await listPublished<EventItem>("events").catch(() => []);
  return <NotFoundView events={events.map((e) => ({ href: `/events/${e.slug}`, label: e.name }))} />;
}
