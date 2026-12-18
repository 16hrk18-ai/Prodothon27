import { describe, expect, it } from "vitest";
import { canAccessModule, canEditScope, canProposeChange, sanitizeGrants, visibleItems } from "@/domain/permissions";
import type { Actor } from "@/domain/types";

const coord = (grants: Actor["grants"], active = true): Actor => ({
  id: "u1", email: "c@x.test", name: "C", role: "coordinator", active, grants,
});
const admin: Actor = { id: "a", email: "a@x.test", name: "A", role: "main_admin", active: true, grants: [] };

describe("permissions", () => {
  const event1Only = coord([{ module: "events", scope: "events", eventIds: ["e1"] }, { module: "schedule", scope: "events", eventIds: ["e1"] }]);

  it("main admin can do everything, including admin-only modules", () => {
    expect(canAccessModule(admin, "settings")).toBe(true);
    expect(canProposeChange(admin, "events", "delete", { name: "x" }, null, "e2")).toBe(true);
  });

  it("coordinators never access admin-only modules", () => {
    const c = coord([{ module: "settings" as never, scope: "all", eventIds: [] }]);
    expect(canAccessModule(c, "settings")).toBe(false);
    expect(canProposeChange(c, "settings", "update", {}, {}, "site")).toBe(false);
  });

  it("event-scoped coordinator can edit their event but not another", () => {
    expect(canEditScope(event1Only, "events", "e1")).toBe(true);
    expect(canEditScope(event1Only, "events", "e2")).toBe(false);
    expect(canProposeChange(event1Only, "events", "update", { name: "a" }, { name: "b" }, "e1")).toBe(true);
    expect(canProposeChange(event1Only, "events", "update", { name: "a" }, { name: "b" }, "e2")).toBe(false);
  });

  it("event-scoped coordinator cannot create new events", () => {
    expect(canProposeChange(event1Only, "events", "create", null, { name: "n" }, null)).toBe(false);
  });

  it("scoped schedule access follows the eventId field; cannot move items between events", () => {
    expect(canProposeChange(event1Only, "schedule", "create", null, { eventId: "e1" }, null)).toBe(true);
    expect(canProposeChange(event1Only, "schedule", "create", null, { eventId: "e2" }, null)).toBe(false);
    expect(canProposeChange(event1Only, "schedule", "create", null, { eventId: "" }, null)).toBe(false);
    expect(canProposeChange(event1Only, "schedule", "update", { eventId: "e1" }, { eventId: "e2" }, "s1")).toBe(false);
    expect(canProposeChange(event1Only, "schedule", "update", { eventId: "e2" }, { eventId: "e1" }, "s1")).toBe(false);
  });

  it("module without a grant is inaccessible", () => {
    expect(canAccessModule(event1Only, "gallery")).toBe(false);
    expect(canProposeChange(event1Only, "gallery", "create", null, {}, null)).toBe(false);
  });

  it("'all' scope grants cover every item; multiple responsibilities combine", () => {
    const c = coord([{ module: "gallery", scope: "all", eventIds: [] }, { module: "sponsors", scope: "all", eventIds: [] }]);
    expect(canProposeChange(c, "gallery", "create", null, {}, null)).toBe(true);
    expect(canProposeChange(c, "sponsors", "update", {}, {}, "s")).toBe(true);
    expect(canProposeChange(c, "faqs", "update", {}, {}, "f")).toBe(false);
  });

  it("revoked (inactive) users have no access at all", () => {
    const c = coord([{ module: "gallery", scope: "all", eventIds: [] }], false);
    expect(canAccessModule(c, "gallery")).toBe(false);
    expect(canProposeChange(c, "gallery", "create", null, {}, null)).toBe(false);
  });

  it("visibleItems filters scoped coordinators to their events", () => {
    const items = [
      { id: "e1", name: "one" },
      { id: "e2", name: "two" },
    ];
    expect(visibleItems(event1Only, "events", items).map((i) => i.id)).toEqual(["e1"]);
    expect(visibleItems(admin, "events", items)).toHaveLength(2);
  });

  it("sanitizeGrants drops unknown/admin-only modules and empty event scopes, never accepts a role", () => {
    const g = sanitizeGrants([
      { module: "settings", scope: "all", eventIds: [] },
      { module: "nope", scope: "all" },
      { module: "events", scope: "events", eventIds: [] },
      { module: "gallery", scope: "events", eventIds: ["x"] }, // gallery has no event field → coerced to all
      { module: "events", scope: "events", eventIds: ["e1", 5] },
    ]);
    expect(g).toEqual([
      { module: "gallery", scope: "all", eventIds: [] },
      { module: "events", scope: "events", eventIds: ["e1"] },
    ]);
  });
});
