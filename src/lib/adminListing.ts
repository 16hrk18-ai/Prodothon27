/** Builds the data the generic admin module screen needs (server-side, permission-aware). */
import { getServices } from "@/services";
import { getResource, type ResourceDef } from "@/domain/resources";
import { canAccessModule, canProposeChange, eventIdOf, hasAllScope, isMainAdmin, visibleItems } from "@/domain/permissions";
import { pickFields } from "@/domain/workflow";
import { ForbiddenError, NotFoundError, type Actor, type Doc, type ResourceKey } from "@/domain/types";

export interface RelationOption { id: string; label: string }

export interface Listing {
  resource: Pick<ResourceDef, "key" | "label" | "singular" | "description" | "fields" | "titleField" | "singleton" | "adminOnly" | "eventField">;
  items: (Doc & { _canEdit: boolean })[];
  canCreate: boolean;
  isAdmin: boolean;
  /** "all" or the event ids the user may attach new items to. */
  allowedEventIds: "all" | string[];
  relations: Record<string, RelationOption[]>;
}

export async function buildListing(actor: Actor, key: string): Promise<Listing> {
  const def = getResource(key);
  if (!def) throw new NotFoundError("Unknown module.");
  if (!canAccessModule(actor, def.key)) throw new ForbiddenError("You do not have access to this module.");
  const { store } = getServices();

  const all = await store.list(def.key);
  const items = visibleItems(actor, def.key, all).map((it) => ({
    ...it,
    _canEdit: canProposeChange(actor, def.key, "update", pickFields(def, it), pickFields(def, it), it.id),
  }));

  const relations: Record<string, RelationOption[]> = {};
  for (const f of def.fields) {
    if (f.type === "relation" && f.relation && !relations[f.relation]) {
      const rdef = getResource(f.relation)!;
      const rows = await store.list(f.relation);
      relations[f.relation] = rows.map((r) => ({ id: r.id, label: String(r[rdef.titleField] ?? r.id) }));
    }
  }

  let allowedEventIds: "all" | string[] = "all";
  if (!hasAllScope(actor, def.key) && !isMainAdmin(actor)) {
    allowedEventIds = Array.from(new Set(actor.grants.filter((g) => g.module === def.key).flatMap((g) => g.eventIds)));
  }

  const canCreate = def.singleton
    ? false
    : canProposeChange(actor, def.key, "create", null, {}, null) || (allowedEventIds !== "all" && def.eventField !== "self" && allowedEventIds.length > 0);

  return {
    resource: {
      key: def.key,
      label: def.label,
      singular: def.singular,
      description: def.description,
      fields: def.fields,
      titleField: def.titleField,
      singleton: def.singleton,
      adminOnly: def.adminOnly,
      eventField: def.eventField,
    },
    items,
    canCreate,
    isAdmin: isMainAdmin(actor),
    allowedEventIds,
    relations,
  };
}

export { eventIdOf };
export type { ResourceKey };
