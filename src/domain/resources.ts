/**
 * Resource registry.
 *
 * Every editable piece of public content is described here once. The same
 * definitions drive: validation (schema.ts), the generic admin forms, the
 * permission checks and the approval inbox diff view.
 */
import type { ResourceKey } from "./types";

export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "email"
  | "tel"
  | "date"
  | "time"
  | "datetime"
  | "number"
  | "boolean"
  | "select"
  | "image"
  | "relation";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  /** For type "relation": the resource the id points at. */
  relation?: ResourceKey;
  help?: string;
  placeholder?: string;
  maxLength?: number;
  /** Show as a column in admin list tables. */
  column?: boolean;
}

export interface ResourceDef {
  key: ResourceKey;
  label: string; // plural, e.g. "Events"
  singular: string;
  group: "Content" | "People" | "Media" | "Site";
  description: string;
  titleField: string;
  fields: FieldDef[];
  /**
   * How this resource ties to an event, for event-scoped permissions.
   * "self" = the item is an event. A field name = that relation field holds the event id.
   */
  eventField?: "self" | string;
  /** Only the Main Administrator may edit (never goes through approval). */
  adminOnly?: boolean;
  /** Single document with id "site". */
  singleton?: boolean;
  /** Field used for sorting lists (ascending). */
  sortBy?: string;
  /** Has an auto-generated URL slug. */
  slugFrom?: string;
}

const placeholderFlag: FieldDef = {
  name: "isPlaceholder",
  label: "Placeholder / sample content",
  type: "boolean",
  help: "Shows a visible “sample” badge on the public site. Untick once the content is official.",
};

const order: FieldDef = {
  name: "order",
  label: "Display order",
  type: "number",
  help: "Lower numbers appear first.",
};

export const SPONSOR_TIERS = ["Title", "Platinum", "Gold", "Silver", "Associate", "Media Partner"] as const;
export const ANNOUNCEMENT_CATEGORIES = ["General", "Registration", "Schedule", "Event update", "Sponsor", "Important"] as const;
export const ANNOUNCEMENT_PRIORITIES = ["normal", "high", "urgent"] as const;
export const SCHEDULE_TYPES = ["Competition", "Workshop", "Talk", "Ceremony", "Break", "Other"] as const;

const opts = (vals: readonly string[]) => vals.map((v) => ({ value: v, label: v }));

export const RESOURCES: Record<ResourceKey, ResourceDef> = {
  categories: {
    key: "categories",
    label: "Event categories",
    singular: "category",
    group: "Content",
    description: "Groups used for event filters.",
    titleField: "name",
    sortBy: "order",
    slugFrom: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, column: true },
      { name: "description", label: "Description", type: "textarea", maxLength: 400 },
      order,
      placeholderFlag,
    ],
  },
  events: {
    key: "events",
    label: "Events",
    singular: "event",
    group: "Content",
    description: "Competitions and main events. Each has its own detail page and Google registration link.",
    titleField: "name",
    eventField: "self",
    sortBy: "order",
    slugFrom: "name",
    fields: [
      { name: "name", label: "Event name", type: "text", required: true, column: true },
      { name: "categoryId", label: "Category", type: "relation", relation: "categories", column: true },
      { name: "logo", label: "Event logo", type: "image", help: "Square or transparent PNG/SVG works best. Shown on the event page and cards." },
      { name: "banner", label: "Banner image", type: "image" },
      { name: "shortDescription", label: "Short description", type: "textarea", maxLength: 300, required: true },
      { name: "fullDescription", label: "Full description", type: "textarea", maxLength: 8000, help: "Separate paragraphs with a blank line." },
      { name: "topics", label: "Suggested topics / domains", type: "textarea", maxLength: 3000, help: "One topic per line. Leave blank if not applicable." },
      {
        name: "roundDetails",
        label: "Round details",
        type: "textarea",
        maxLength: 8000,
        help: "One block per round, separated by a blank line. The first line of each block is its heading.",
      },
      {
        name: "figures",
        label: "Figures / diagrams",
        type: "textarea",
        maxLength: 3000,
        help: "One per line: image-path-or-https-URL | caption. A line without an image path becomes a note. Upload images under Admin → Images, then paste the path.",
      },
      { name: "rules", label: "Rules and guidelines", type: "textarea", maxLength: 8000, help: "One rule per line." },
      { name: "evaluationCriteria", label: "Evaluation / scoring criteria", type: "textarea", maxLength: 4000, help: "One criterion per line." },
      { name: "teamSize", label: "Team size", type: "text", maxLength: 60, placeholder: "e.g. 2–4 members" },
      { name: "rounds", label: "Number of rounds", type: "text", maxLength: 60, placeholder: "e.g. 2" },
      { name: "expectedParticipants", label: "Expected participants", type: "text", maxLength: 60, placeholder: "e.g. 30 teams" },
      { name: "eligibility", label: "Eligibility", type: "textarea", maxLength: 600 },
      { name: "facultyGuides", label: "Faculty guides", type: "textarea", maxLength: 1000, help: "One name per line." },
      { name: "studentCoordinators", label: "Student coordinators", type: "textarea", maxLength: 1000, help: "One name per line. Names only — do not publish roll numbers or personal contact details here." },
      { name: "date", label: "Date", type: "date", help: "Leave blank until officially confirmed.", column: true },
      { name: "time", label: "Start time", type: "time" },
      { name: "endTime", label: "End time", type: "time" },
      { name: "venue", label: "Venue", type: "text", maxLength: 160 },
      { name: "coordinatorName", label: "Contact coordinator", type: "text", maxLength: 120 },
      { name: "coordinatorEmail", label: "Coordinator email", type: "email" },
      { name: "coordinatorPhone", label: "Coordinator phone", type: "tel" },
      {
        name: "registrationUrl",
        label: "Registration URL (Google Docs / Forms)",
        type: "url",
        help: "Opens in a new tab. Use the event’s own Google Docs/Forms link.",
      },
      { name: "featured", label: "Featured on homepage", type: "boolean" },
      order,
      placeholderFlag,
    ],
  },
  workshops: {
    key: "workshops",
    label: "Workshops",
    singular: "workshop",
    group: "Content",
    description: "Workshop listing and detail pages.",
    titleField: "title",
    eventField: "eventId",
    sortBy: "order",
    slugFrom: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, column: true },
      { name: "eventId", label: "Related event (optional)", type: "relation", relation: "events" },
      { name: "logo", label: "Workshop / partner logo", type: "image", help: "Shown on the workshop page and card." },
      { name: "banner", label: "Banner image", type: "image" },
      { name: "shortDescription", label: "Short description", type: "textarea", maxLength: 300, required: true },
      { name: "fullDescription", label: "Full description", type: "textarea", maxLength: 8000, help: "Separate paragraphs with a blank line." },
      { name: "aboutCompany", label: "About the company / host organisation", type: "textarea", maxLength: 3000 },
      { name: "instructor", label: "Speakers / instructors", type: "text", maxLength: 160 },
      { name: "expectedParticipants", label: "Expected participants", type: "text", maxLength: 60 },
      { name: "studentCoordinators", label: "Student coordinators", type: "textarea", maxLength: 1000, help: "One name per line. Names only." },
      { name: "date", label: "Date", type: "date", column: true },
      { name: "time", label: "Start time", type: "time" },
      { name: "endTime", label: "End time", type: "time" },
      { name: "venue", label: "Venue", type: "text", maxLength: 160 },
      { name: "registrationUrl", label: "Registration URL", type: "url" },
      order,
      placeholderFlag,
    ],
  },
  schedule: {
    key: "schedule",
    label: "Schedule",
    singular: "schedule item",
    group: "Content",
    description: "Timetable entries shown on the Schedule page.",
    titleField: "title",
    eventField: "eventId",
    sortBy: "date",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, column: true },
      { name: "eventId", label: "Related event (optional)", type: "relation", relation: "events" },
      { name: "date", label: "Date", type: "date", required: true, column: true },
      { name: "startTime", label: "Start time", type: "time", required: true, column: true },
      { name: "endTime", label: "End time", type: "time" },
      { name: "venue", label: "Venue", type: "text", maxLength: 160 },
      { name: "type", label: "Type", type: "select", options: opts(SCHEDULE_TYPES) },
      { name: "categoryId", label: "Category", type: "relation", relation: "categories" },
      { name: "description", label: "Notes", type: "textarea", maxLength: 600 },
      placeholderFlag,
    ],
  },
  speakers: {
    key: "speakers",
    label: "Speakers",
    singular: "speaker",
    group: "People",
    description: "Guest speaker profiles.",
    titleField: "name",
    eventField: "eventId",
    sortBy: "order",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, column: true },
      { name: "photo", label: "Photograph", type: "image" },
      { name: "designation", label: "Designation", type: "text", maxLength: 160, column: true },
      { name: "organisation", label: "Organisation", type: "text", maxLength: 160 },
      { name: "bio", label: "Biography", type: "textarea", maxLength: 3000 },
      { name: "eventId", label: "Associated event (optional)", type: "relation", relation: "events" },
      order,
      placeholderFlag,
    ],
  },
  judges: {
    key: "judges",
    label: "Judges",
    singular: "judge",
    group: "People",
    description: "Judge profiles.",
    titleField: "name",
    eventField: "eventId",
    sortBy: "order",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, column: true },
      { name: "photo", label: "Photograph", type: "image" },
      { name: "designation", label: "Designation", type: "text", maxLength: 160, column: true },
      { name: "organisation", label: "Organisation", type: "text", maxLength: 160 },
      { name: "bio", label: "Biography", type: "textarea", maxLength: 3000 },
      { name: "eventId", label: "Associated event (optional)", type: "relation", relation: "events" },
      order,
      placeholderFlag,
    ],
  },
  sponsors: {
    key: "sponsors",
    label: "Sponsors",
    singular: "sponsor",
    group: "People",
    description: "Sponsor logos grouped by tier.",
    titleField: "name",
    sortBy: "order",
    fields: [
      { name: "name", label: "Sponsor name", type: "text", required: true, column: true },
      { name: "logo", label: "Logo", type: "image", help: "Prefer SVG or transparent PNG." },
      { name: "tier", label: "Sponsor category", type: "select", options: opts(SPONSOR_TIERS), required: true, column: true },
      { name: "website", label: "Website", type: "url" },
      { name: "description", label: "Short note", type: "textarea", maxLength: 300 },
      order,
      placeholderFlag,
    ],
  },
  announcements: {
    key: "announcements",
    label: "Announcements",
    singular: "announcement",
    group: "Content",
    description: "News items and the ticker. Coordinator announcements always need Main Admin approval.",
    titleField: "title",
    sortBy: "startDate",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, column: true, maxLength: 160 },
      { name: "description", label: "Description", type: "textarea", required: true, maxLength: 1500 },
      { name: "category", label: "Category", type: "select", options: opts(ANNOUNCEMENT_CATEGORIES), column: true },
      { name: "priority", label: "Priority", type: "select", options: opts(ANNOUNCEMENT_PRIORITIES), column: true },
      { name: "startDate", label: "Start date", type: "date", help: "Shown from this date. Blank = immediately." },
      { name: "expiryDate", label: "Expiry date", type: "date", help: "Hidden after this date. Blank = never." },
      { name: "link", label: "Optional link", type: "url" },
      placeholderFlag,
    ],
  },
  gallery: {
    key: "gallery",
    label: "Gallery",
    singular: "gallery image",
    group: "Media",
    description: "Images for the Previous Editions gallery.",
    titleField: "caption",
    eventField: undefined,
    sortBy: "order",
    fields: [
      { name: "image", label: "Image", type: "image", required: true },
      { name: "caption", label: "Caption", type: "text", required: true, maxLength: 200, column: true },
      { name: "editionId", label: "Edition (optional)", type: "relation", relation: "editions" },
      order,
      placeholderFlag,
    ],
  },
  editions: {
    key: "editions",
    label: "Previous editions",
    singular: "edition",
    group: "Media",
    description: "Archive entries for past Prodothon editions. Only add facts supplied by the organisers.",
    titleField: "title",
    sortBy: "order",
    slugFrom: "title",
    fields: [
      { name: "year", label: "Year", type: "text", required: true, maxLength: 10, column: true },
      { name: "title", label: "Title", type: "text", required: true, column: true },
      { name: "summary", label: "Summary", type: "textarea", maxLength: 3000 },
      { name: "highlights", label: "Highlights", type: "textarea", maxLength: 3000, help: "One highlight per line." },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "link", label: "Link to archive site", type: "url" },
      order,
      placeholderFlag,
    ],
  },
  faqs: {
    key: "faqs",
    label: "FAQs",
    singular: "FAQ",
    group: "Content",
    description: "Searchable, categorised questions.",
    titleField: "question",
    sortBy: "order",
    fields: [
      { name: "question", label: "Question", type: "text", required: true, maxLength: 240, column: true },
      { name: "answer", label: "Answer", type: "textarea", required: true, maxLength: 3000 },
      { name: "category", label: "Category", type: "text", maxLength: 60, column: true, help: "e.g. Registration, Events, Venue" },
      order,
      placeholderFlag,
    ],
  },
  contacts: {
    key: "contacts",
    label: "Contact information",
    singular: "contact",
    group: "Site",
    description: "Coordinator names, emails and phone numbers on the Contact page.",
    titleField: "name",
    sortBy: "order",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, column: true },
      { name: "role", label: "Role", type: "text", maxLength: 120, column: true },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "link", label: "Other link", type: "url" },
      order,
      placeholderFlag,
    ],
  },
  team: {
    key: "team",
    label: "Organising team",
    singular: "team member",
    group: "People",
    description: "Shown on the About page.",
    titleField: "name",
    sortBy: "order",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, column: true },
      { name: "role", label: "Role", type: "text", maxLength: 120, column: true },
      { name: "photo", label: "Photograph", type: "image" },
      { name: "bio", label: "Short bio", type: "textarea", maxLength: 600 },
      order,
      placeholderFlag,
    ],
  },
  brochure: {
    key: "brochure",
    label: "Brochure",
    singular: "brochure",
    group: "Media",
    description: "Downloadable event brochure. The first published entry is used on the website.",
    titleField: "title",
    sortBy: "order",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, column: true },
      { name: "fileUrl", label: "PDF file URL", type: "url", required: true, help: "Upload below or paste a link to the PDF." },
      { name: "description", label: "Description", type: "textarea", maxLength: 300 },
      order,
      placeholderFlag,
    ],
  },
  settings: {
    key: "settings",
    label: "Website settings",
    singular: "settings",
    group: "Site",
    description: "Global text, countdown, social links and homepage copy. Main Administrator only.",
    titleField: "tagline",
    adminOnly: true,
    singleton: true,
    fields: [
      { name: "tagline", label: "Hero headline", type: "text", required: true, maxLength: 80 },
      { name: "heroSubline", label: "Hero supporting line", type: "text", maxLength: 200 },
      { name: "countdownTarget", label: "Countdown target (date & time)", type: "datetime", help: "Leave blank to show “dates to be announced”." },
      { name: "countdownIsPlaceholder", label: "Countdown date is a placeholder", type: "boolean" },
      { name: "eventDatesText", label: "Event dates (display text)", type: "text", maxLength: 120, placeholder: "To be announced" },
      { name: "venueText", label: "Venue (display text)", type: "text", maxLength: 160 },
      { name: "registrationOpen", label: "Registrations open", type: "boolean" },
      { name: "aboutText", label: "About Prodothon", type: "textarea", maxLength: 4000 },
      { name: "vision", label: "Vision", type: "textarea", maxLength: 1000 },
      { name: "mission", label: "Mission", type: "textarea", maxLength: 1000 },
      { name: "institutionName", label: "Organising institution", type: "text", maxLength: 160 },
      { name: "institutionText", label: "About the institution", type: "textarea", maxLength: 3000 },
      { name: "ctaTitle", label: "Final call-to-action title", type: "text", maxLength: 120 },
      { name: "ctaText", label: "Final call-to-action text", type: "textarea", maxLength: 400 },
      { name: "contactEmail", label: "General contact email", type: "email" },
      { name: "contactPhone", label: "General contact phone", type: "tel" },
      { name: "address", label: "Address", type: "textarea", maxLength: 400 },
      { name: "mapUrl", label: "Map link", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "youtube", label: "YouTube URL", type: "url" },
      { name: "twitter", label: "X / Twitter URL", type: "url" },
      { name: "facebook", label: "Facebook URL", type: "url" },
      { name: "seoDescription", label: "SEO description", type: "textarea", maxLength: 300 },
      { name: "ogImage", label: "Social share image", type: "image" },
      placeholderFlag,
    ],
  },
};

export const RESOURCE_KEYS = Object.keys(RESOURCES) as ResourceKey[];

export function getResource(key: string): ResourceDef | null {
  return (RESOURCES as Record<string, ResourceDef | undefined>)[key] ?? null;
}

/** Modules a coordinator can ever be granted (everything except admin-only). */
export const GRANTABLE_KEYS = RESOURCE_KEYS.filter((k) => !RESOURCES[k].adminOnly);
