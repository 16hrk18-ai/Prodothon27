/**
 * Read-side queries used by the PUBLIC website. Only published content is
 * ever returned here.
 */
import { getServices } from "@/services";
import type { ContentItem, ResourceKey } from "./types";

export interface Settings extends ContentItem {
  tagline: string;
  heroSubline: string;
  countdownTarget: string;
  countdownIsPlaceholder: boolean;
  eventDatesText: string;
  venueText: string;
  registrationOpen: boolean;
  aboutText: string;
  vision: string;
  mission: string;
  institutionName: string;
  institutionText: string;
  ctaTitle: string;
  ctaText: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  mapUrl: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  twitter: string;
  facebook: string;
  seoDescription: string;
  ogImage: string;
}

export interface EventItem extends ContentItem {
  slug: string;
  name: string;
  categoryId: string;
  logo?: string;
  banner: string;
  shortDescription: string;
  fullDescription: string;
  topics?: string;
  roundDetails?: string;
  figures?: string;
  rules: string;
  evaluationCriteria?: string;
  teamSize: string;
  rounds?: string;
  expectedParticipants?: string;
  eligibility: string;
  facultyGuides?: string;
  studentCoordinators?: string;
  date: string;
  time: string;
  endTime?: string;
  venue: string;
  coordinatorName: string;
  coordinatorEmail: string;
  coordinatorPhone: string;
  registrationUrl: string;
  featured: boolean;
  order?: number;
}
export interface CategoryItem extends ContentItem { slug: string; name: string; description: string; order?: number }
export interface WorkshopItem extends ContentItem {
  slug: string; title: string; eventId: string; logo?: string; banner: string; shortDescription: string; fullDescription: string;
  aboutCompany?: string; expectedParticipants?: string; studentCoordinators?: string; endTime?: string;
  instructor: string; date: string; time: string; venue: string; registrationUrl: string; order?: number;
}
export interface ScheduleItem extends ContentItem {
  title: string; eventId: string; date: string; startTime: string; endTime: string; venue: string; type: string; categoryId: string; description: string;
}
export interface PersonItem extends ContentItem { name: string; photo: string; designation: string; organisation: string; bio: string; eventId: string; order?: number }
export interface SponsorItem extends ContentItem { name: string; logo: string; tier: string; website: string; description: string; order?: number }
export interface AnnouncementItem extends ContentItem {
  title: string; description: string; category: string; priority: string; startDate: string; expiryDate: string; link: string;
}
export interface GalleryItem extends ContentItem { image: string; caption: string; editionId: string; order?: number }
export interface EditionItem extends ContentItem { slug: string; year: string; title: string; summary: string; highlights: string; cover: string; link: string; order?: number }
export interface FaqItem extends ContentItem { question: string; answer: string; category: string; order?: number }
export interface ContactItem extends ContentItem { name: string; role: string; email: string; phone: string; link: string; order?: number }
export interface TeamItem extends ContentItem { name: string; role: string; photo: string; bio: string; order?: number }
export interface BrochureItem extends ContentItem { title: string; fileUrl: string; description: string; order?: number }

const byOrder = (a: ContentItem, b: ContentItem) =>
  (Number((a as { order?: number }).order ?? 9999) - Number((b as { order?: number }).order ?? 9999)) ||
  String(a.createdAt).localeCompare(String(b.createdAt));

export async function listPublished<T extends ContentItem>(key: ResourceKey): Promise<T[]> {
  const { store } = getServices();
  const all = await store.list<T>(key);
  return all.filter((i) => i.status === "published").sort(byOrder);
}

export async function getSettings(): Promise<Settings> {
  const { store } = getServices();
  const s = await store.get<Settings>("settings", "site");
  return (s ?? ({} as Settings)) as Settings;
}

export async function getBySlug<T extends ContentItem & { slug: string }>(key: ResourceKey, slug: string): Promise<T | null> {
  const items = await listPublished<T>(key);
  return items.find((i) => i.slug === slug) ?? null;
}

/** Old v0.1–0.3 sample URLs → their real replacements, so bookmarks and shared links never dead-end. */
const LEGACY_SLUGS: Record<string, Record<string, string>> = {
  events: {
    "sample-event-1": "paper-project-presentation",
    "sample-event-2": "stick-it-structure-it",
    "sample-event-3": "cad-master-challenge",
    "sample-event-4": "the-production-meishu",
  },
  workshops: { "sample-workshop-1": "gishnu-gears-workshop", "sample-workshop-2": "gishnu-gears-workshop" },
};
export function legacySlugTarget(key: "events" | "workshops", slug: string): string | null {
  return LEGACY_SLUGS[key]?.[slug] ?? null;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

export function isAnnouncementActive(a: AnnouncementItem, today = todayStr()): boolean {
  if (a.status !== "published") return false;
  if (a.startDate && a.startDate > today) return false;
  if (a.expiryDate && a.expiryDate < today) return false;
  return true;
}

const PRIORITY_RANK: Record<string, number> = { urgent: 0, high: 1, normal: 2 };

export async function listActiveAnnouncements(): Promise<AnnouncementItem[]> {
  const all = await listPublished<AnnouncementItem>("announcements");
  return all
    .filter((a) => isAnnouncementActive(a))
    .sort((a, b) => (PRIORITY_RANK[a.priority] ?? 2) - (PRIORITY_RANK[b.priority] ?? 2) || String(b.startDate).localeCompare(String(a.startDate)));
}

export async function getBrochure(): Promise<BrochureItem | null> {
  return (await listPublished<BrochureItem>("brochure"))[0] ?? null;
}

export { splitLines } from "@/lib/format";
