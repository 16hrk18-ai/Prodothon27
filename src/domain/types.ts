/**
 * Core domain types. Backend-independent: nothing here knows about
 * JSON files, Supabase, Firebase or Appwrite.
 */

export type ResourceKey =
  | "categories"
  | "events"
  | "workshops"
  | "schedule"
  | "speakers"
  | "judges"
  | "sponsors"
  | "announcements"
  | "gallery"
  | "editions"
  | "faqs"
  | "contacts"
  | "team"
  | "brochure"
  | "settings";

export type ContentStatus = "draft" | "published";
export type Role = "main_admin" | "coordinator";

/** Generic stored document. Resource-specific fields are validated via resource definitions. */
export interface Doc {
  id: string;
  [key: string]: unknown;
}

export interface ContentItem extends Doc {
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  isPlaceholder?: boolean;
}

/** A single permission grant. A coordinator may hold many. */
export interface Grant {
  module: ResourceKey;
  /** "all" = every item in the module. "events" = only items tied to the listed events. */
  scope: "all" | "events";
  eventIds: string[];
}

export interface UserRecord extends Doc {
  email: string;
  name: string;
  role: Role;
  /** Revoking access sets this false (or deletes the record). */
  active: boolean;
  grants: Grant[];
  createdAt: string;
  lastLoginAt?: string;
}

export type SubmissionAction = "create" | "update" | "delete";
export type SubmissionStatus = "pending" | "approved" | "rejected" | "revision_requested";

export interface SubmissionHistoryEntry {
  at: string;
  by: string; // email
  event: "submitted" | "resubmitted" | "approved" | "rejected" | "revision_requested";
  note?: string;
}

export interface Submission extends Doc {
  resource: ResourceKey;
  action: SubmissionAction;
  /** Target item id (null for create until approved). */
  itemId: string | null;
  title: string;
  eventId: string | null;
  previous: Record<string, unknown> | null;
  /** updatedAt of the live item when the change was proposed (detects edits made since). */
  baseUpdatedAt?: string;
  proposed: Record<string, unknown> | null;
  status: SubmissionStatus;
  submittedBy: { id: string; email: string; name: string };
  submittedAt: string;
  reviewedBy?: { id: string; email: string; name: string };
  reviewedAt?: string;
  reviewNote?: string;
  history: SubmissionHistoryEntry[];
}

export interface ActivityEntry extends Doc {
  at: string;
  userId: string;
  userEmail: string;
  userName: string;
  action: string; // e.g. "create", "update", "delete", "submit", "approve", "reject", "request_revision", "login", "user.create"
  resource?: string;
  itemId?: string;
  itemLabel?: string;
  previous?: unknown;
  next?: unknown;
  /** Publication status after the action, where relevant. */
  status?: string;
  note?: string;
}

export interface Enquiry extends Doc {
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Subscriber extends Doc {
  email: string;
  createdAt: string;
}

export type CollectionName =
  | ResourceKey
  | "users"
  | "submissions"
  | "activity"
  | "enquiries"
  | "subscribers";

/** The authenticated actor performing a write. */
export interface Actor {
  id: string;
  email: string;
  name: string;
  role: Role;
  active: boolean;
  grants: Grant[];
}

export class ForbiddenError extends Error {
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "ForbiddenError";
  }
}
export class ValidationError extends Error {
  fieldErrors: Record<string, string>;
  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ValidationError";
    this.fieldErrors = fieldErrors;
  }
}
export class NotFoundError extends Error {
  constructor(message = "Not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}
export class ConflictError extends Error {
  constructor(message = "Conflict.") {
    super(message);
    this.name = "ConflictError";
  }
}
