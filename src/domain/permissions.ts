/**
 * Permission rules. PURE functions — no I/O — so they are unit-tested and
 * can be reused by any backend adapter. These run SERVER-SIDE on every
 * write; the UI only mirrors them for convenience.
 */
import { getResource, type ResourceDef } from "./resources";
import type { Actor, Doc, Grant, ResourceKey } from "./types";

export function isMainAdmin(u: Pick<Actor, "role" | "active"> | null | undefined): boolean {
  return !!u && u.active && u.role === "main_admin";
}

function grantsFor(u: Actor, module: ResourceKey): Grant[] {
  return u.grants.filter((g) => g.module === module);
}

/** Can the user see/open this dashboard module at all? */
export function canAccessModule(u: Actor | null | undefined, key: ResourceKey): boolean {
  if (!u || !u.active) return false;
  if (isMainAdmin(u)) return true;
  const def = getResource(key);
  if (!def || def.adminOnly) return false;
  return grantsFor(u, key).length > 0;
}

/** The event id an item belongs to, according to the resource definition. */
export function eventIdOf(def: ResourceDef, item: Record<string, unknown> | null | undefined, itemId?: string | null): string | null {
  if (!def.eventField) return null;
  if (def.eventField === "self") return (itemId ?? (item?.id as string | undefined)) || null;
  const v = item?.[def.eventField];
  return typeof v === "string" && v ? v : null;
}

/** May the user change an item that belongs to `eventId` (null = not event-specific)? */
export function canEditScope(u: Actor | null | undefined, key: ResourceKey, eventId: string | null): boolean {
  if (!u || !u.active) return false;
  if (isMainAdmin(u)) return true;
  const def = getResource(key);
  if (!def || def.adminOnly) return false;
  for (const g of grantsFor(u, key)) {
    if (g.scope === "all") return true;
    if (g.scope === "events" && def.eventField && eventId && g.eventIds.includes(eventId)) return true;
  }
  return false;
}

/**
 * May the user propose this specific change?
 * For updates, BOTH the previous and the proposed event must be permitted
 * (so a coordinator cannot move an item into, or out of, an event they do not own).
 * Creating an event ("self") needs an "all" grant because it has no id yet.
 */
export function canProposeChange(
  u: Actor | null | undefined,
  key: ResourceKey,
  action: "create" | "update" | "delete",
  previous: Record<string, unknown> | null,
  proposed: Record<string, unknown> | null,
  itemId: string | null
): boolean {
  if (!u || !u.active) return false;
  if (isMainAdmin(u)) return true;
  const def = getResource(key);
  if (!def || def.adminOnly) return false;

  if (action === "create") {
    if (def.eventField === "self") return canEditScope(u, key, null) && hasAllScope(u, key);
    return canEditScope(u, key, eventIdOf(def, proposed));
  }
  const before = eventIdOf(def, previous, itemId);
  if (!canEditScope(u, key, before)) return false;
  if (action === "update" && def.eventField && def.eventField !== "self") {
    const after = eventIdOf(def, proposed);
    if (after !== before && !canEditScope(u, key, after)) return false;
  }
  return true;
}

export function hasAllScope(u: Actor, key: ResourceKey): boolean {
  return isMainAdmin(u) || grantsFor(u, key).some((g) => g.scope === "all");
}

/** Which items may this user see in the dashboard list? */
export function visibleItems<T extends Doc>(u: Actor, key: ResourceKey, items: T[]): T[] {
  if (isMainAdmin(u)) return items;
  const def = getResource(key);
  if (!def || !canAccessModule(u, key)) return [];
  if (hasAllScope(u, key)) return items;
  return items.filter((it) => canEditScope(u, key, eventIdOf(def, it, it.id)));
}

export function canManageUsers(u: Actor | null | undefined): boolean {
  return isMainAdmin(u);
}
export function canReviewSubmissions(u: Actor | null | undefined): boolean {
  return isMainAdmin(u);
}
export function canViewActivity(u: Actor | null | undefined): boolean {
  return isMainAdmin(u);
}

/** Normalise untrusted grants coming from the permissions UI. */
export function sanitizeGrants(input: unknown): Grant[] {
  if (!Array.isArray(input)) return [];
  const out: Grant[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const g = raw as Partial<Grant>;
    const def = typeof g.module === "string" ? getResource(g.module) : null;
    if (!def || def.adminOnly) continue;
    const scope = g.scope === "events" && def.eventField ? "events" : "all";
    const eventIds = scope === "events" && Array.isArray(g.eventIds) ? g.eventIds.filter((x): x is string => typeof x === "string") : [];
    if (scope === "events" && eventIds.length === 0) continue;
    out.push({ module: def.key, scope, eventIds });
  }
  return out;
}
