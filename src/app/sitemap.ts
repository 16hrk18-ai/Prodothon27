import type { MetadataRoute } from "next";
import { env } from "@/config/env";
import { ALL_NAV } from "@/config/site";
import { listPublished, type EventItem, type WorkshopItem } from "@/domain/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl || "http://localhost:3000";
  const [events, workshops] = await Promise.all([listPublished<EventItem>("events"), listPublished<WorkshopItem>("workshops")]);
  return [
    ...ALL_NAV.map((n) => ({ url: `${base}${n.href === "/" ? "" : n.href}` })),
    ...events.map((e) => ({ url: `${base}/events/${e.slug}` })),
    ...workshops.map((w) => ({ url: `${base}/workshops/${w.slug}` })),
  ];
}
