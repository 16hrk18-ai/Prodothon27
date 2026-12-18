import { beforeEach, describe, expect, it } from "vitest";
import { applyChange, reviewSubmission, resubmit } from "@/domain/workflow";
import { createCoordinator, updateCoordinator } from "@/domain/users";
import { ForbiddenError, ValidationError, ConflictError, type ActivityEntry, type Submission } from "@/domain/types";
import { ADMIN, COORD_EVENT1, COORD_MEDIA, MemoryStore, actorFor } from "./helpers";

let store: MemoryStore;
beforeEach(() => {
  store = new MemoryStore();
});

describe("approval workflow", () => {
  it("coordinator edits become pending submissions and never change live content", async () => {
    const coord = await actorFor(store, COORD_EVENT1);
    const res = await applyChange(store, coord, "events", { action: "update", itemId: "evt_paper", data: { shortDescription: "New text" } });
    expect(res.mode).toBe("submitted");
    const live = await store.get("events", "evt_paper");
    expect(live!.shortDescription).not.toBe("New text");
    const subs = await store.list<Submission>("submissions");
    expect(subs).toHaveLength(1);
    expect(subs[0].status).toBe("pending");
    expect(subs[0].previous!.shortDescription).toBe(live!.shortDescription);
    expect(subs[0].proposed!.shortDescription).toBe("New text");
    expect(subs[0].eventId).toBe("evt_paper");
  });

  it("coordinator cannot edit an event they are not assigned to (server-side)", async () => {
    const coord = await actorFor(store, COORD_EVENT1);
    await expect(applyChange(store, coord, "events", { action: "update", itemId: "evt_stick", data: { shortDescription: "hax" } })).rejects.toBeInstanceOf(ForbiddenError);
    expect(await store.list("submissions")).toHaveLength(0);
  });

  it("coordinator cannot touch modules outside their grants or admin-only settings", async () => {
    const coord = await actorFor(store, COORD_EVENT1);
    await expect(applyChange(store, coord, "faqs", { action: "create", data: { question: "q", answer: "a" } })).rejects.toBeInstanceOf(ForbiddenError);
    await expect(applyChange(store, coord, "settings", { action: "update", data: { tagline: "pwned" } })).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("coordinators cannot self-publish by passing status", async () => {
    const coord = await actorFor(store, COORD_MEDIA);
    const res = await applyChange(store, coord, "gallery", {
      action: "create",
      data: { image: "/placeholders/banner-1.svg", caption: "New photo" },
      status: "published",
    });
    expect(res.mode).toBe("submitted");
    expect((await store.list("gallery")).some((g) => g.caption === "New photo")).toBe(false);
  });

  it("only the Main Admin can approve; approval publishes and is logged", async () => {
    const coord = await actorFor(store, COORD_EVENT1);
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, coord, "events", { action: "update", itemId: "evt_paper", data: { shortDescription: "Approved text" } });
    if (res.mode !== "submitted") throw new Error("expected submission");
    const id = res.submission.id;

    await expect(reviewSubmission(store, coord, id, { decision: "approve" })).rejects.toBeInstanceOf(ForbiddenError);
    expect((await store.get("events", "evt_paper"))!.shortDescription).not.toBe("Approved text");

    const done = await reviewSubmission(store, admin, id, { decision: "approve" });
    expect(done.status).toBe("approved");
    expect((await store.get("events", "evt_paper"))!.shortDescription).toBe("Approved text");

    const log = await store.list<ActivityEntry>("activity");
    expect(log.map((l) => l.action)).toEqual(expect.arrayContaining(["submit", "approve"]));
    await expect(reviewSubmission(store, admin, id, { decision: "approve" })).rejects.toBeInstanceOf(ConflictError);
  });

  it("rejection needs a reason and leaves live content untouched", async () => {
    const coord = await actorFor(store, COORD_MEDIA);
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, coord, "sponsors", { action: "create", data: { name: "Acme", tier: "Gold" } });
    if (res.mode !== "submitted") throw new Error();
    await expect(reviewSubmission(store, admin, res.submission.id, { decision: "reject" })).rejects.toBeInstanceOf(ValidationError);
    const rejected = await reviewSubmission(store, admin, res.submission.id, { decision: "reject", reason: "Logo missing" });
    expect(rejected.status).toBe("rejected");
    expect(rejected.reviewNote).toBe("Logo missing");
    expect((await store.list("sponsors")).some((s) => s.name === "Acme")).toBe(false);
  });

  it("request revision → author resubmits → approve creates the item", async () => {
    const coord = await actorFor(store, COORD_MEDIA);
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, coord, "sponsors", { action: "create", data: { name: "Acme", tier: "Gold" } });
    if (res.mode !== "submitted") throw new Error();
    const id = res.submission.id;
    await reviewSubmission(store, admin, id, { decision: "revision", reason: "Add a website" });
    // Cannot approve until resubmitted
    await expect(reviewSubmission(store, admin, id, { decision: "approve" })).rejects.toBeInstanceOf(ConflictError);
    const other = await actorFor(store, COORD_EVENT1);
    await expect(resubmit(store, other, id, { website: "https://acme.test" })).rejects.toBeInstanceOf(ForbiddenError);
    const re = await resubmit(store, coord, id, { website: "https://acme.test" });
    expect(re.status).toBe("pending");
    await reviewSubmission(store, admin, id, { decision: "approve" });
    const created = (await store.list("sponsors")).find((s) => s.name === "Acme")!;
    expect(created.website).toBe("https://acme.test");
    expect(created.status).toBe("published");
  });

  it("admin can amend the proposal before approving (announcement flow)", async () => {
    const coord = await actorFor(store, COORD_MEDIA);
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, coord, "announcements", {
      action: "create",
      data: { title: "Draft announcement", description: "Typo hree", category: "General", priority: "normal" },
    });
    if (res.mode !== "submitted") throw new Error();
    expect((await store.list("announcements")).some((a) => a.title === "Draft announcement")).toBe(false);
    await reviewSubmission(store, admin, res.submission.id, { decision: "approve", edits: { description: "Typo here" } });
    const a = (await store.list("announcements")).find((x) => x.title === "Draft announcement")!;
    expect(a.description).toBe("Typo here");
    expect(a.status).toBe("published");
  });

  it("deletions by coordinators also require approval", async () => {
    const coord = await actorFor(store, COORD_MEDIA);
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, coord, "sponsors", { action: "delete", itemId: "spn_1" });
    if (res.mode !== "submitted") throw new Error();
    expect(await store.get("sponsors", "spn_1")).not.toBeNull();
    await reviewSubmission(store, admin, res.submission.id, { decision: "approve" });
    expect(await store.get("sponsors", "spn_1")).toBeNull();
  });

  it("validation rejects unsafe URLs and missing required fields", async () => {
    const admin = await actorFor(store, ADMIN);
    await expect(applyChange(store, admin, "events", { action: "update", itemId: "evt_paper", data: { registrationUrl: "javascript:alert(1)" } })).rejects.toBeInstanceOf(ValidationError);
    await expect(applyChange(store, admin, "faqs", { action: "create", data: { question: "" } })).rejects.toBeInstanceOf(ValidationError);
  });

  it("admin direct edits are applied immediately and logged with previous/new values", async () => {
    const admin = await actorFor(store, ADMIN);
    const res = await applyChange(store, admin, "events", { action: "update", itemId: "evt_stick", data: { venue: "Hall Z" } });
    expect(res.mode).toBe("applied");
    expect((await store.get("events", "evt_stick"))!.venue).toBe("Hall Z");
    const entry = (await store.list<ActivityEntry>("activity")).find((a) => a.action === "update")!;
    expect(JSON.stringify(entry.next)).toContain("Hall Z");
  });

  it("created events get a unique slug; categories in use cannot be deleted", async () => {
    const admin = await actorFor(store, ADMIN);
    const r = await applyChange(store, admin, "events", { action: "create", data: { name: "Paper Project Presentation Demo", shortDescription: "dup" }, status: "draft" });
    if (r.mode !== "applied") throw new Error();
    expect(r.item!.slug).toBe("paper-project-presentation-demo");
    expect(r.item!.status).toBe("draft");
    await expect(applyChange(store, admin, "categories", { action: "delete", itemId: "cat_technical" })).rejects.toBeInstanceOf(ConflictError);
  });
});

describe("user management", () => {
  it("only the Main Admin can authorise coordinators, role is forced to coordinator", async () => {
    const admin = await actorFor(store, ADMIN);
    const coord = await actorFor(store, COORD_MEDIA);
    await expect(createCoordinator(store, coord, { email: "x@y.test", name: "X Y" })).rejects.toBeInstanceOf(ForbiddenError);
    const u = await createCoordinator(store, admin, { email: " New@Y.test ", name: "New One", grants: [{ module: "faqs", scope: "all" }], role: "main_admin" } as never);
    expect(u.email).toBe("new@y.test");
    expect(u.role).toBe("coordinator");
    await expect(createCoordinator(store, admin, { email: "new@y.test", name: "Dup" })).rejects.toBeInstanceOf(ConflictError);
  });

  it("revoking a coordinator removes all ability to change content", async () => {
    const admin = await actorFor(store, ADMIN);
    await updateCoordinator(store, admin, COORD_MEDIA, { active: false });
    const revoked = await actorFor(store, COORD_MEDIA);
    await expect(applyChange(store, revoked, "gallery", { action: "create", data: { image: "/x.png", caption: "c" } })).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("the Main Admin account cannot be edited or escalated through the API", async () => {
    const admin = await actorFor(store, ADMIN);
    await expect(updateCoordinator(store, admin, ADMIN, { active: false })).rejects.toBeInstanceOf(ForbiddenError);
  });
});

import { migrateSeed, buildSeed, EVENT_IDS } from "@/domain/seed";
describe("migrateSeed", () => {
  const legacy = () => {
    const db = structuredClone(store.db);
    db.meta = [];
    db.events = [
      { id: "evt_sample_1", name: "Sample Event 1", isPlaceholder: true } as never,
      { id: "evt_custom", name: "Edited by admin" } as never,
    ];
    return db;
  };
  it("replaces untouched legacy samples, keeps real docs, and is idempotent", () => {
    const db = legacy();
    migrateSeed(db as never, buildSeed("admin@example.invalid"));
    const ids = db.events.map((e) => e.id);
    expect(ids).not.toContain("evt_sample_1");
    expect(ids).toContain("evt_custom");
    expect(ids).toContain(EVENT_IDS.paper);
    const before = JSON.stringify(db);
    expect(migrateSeed(db as never, buildSeed("admin@example.invalid"))).toBe(false);
    expect(JSON.stringify(db)).toBe(before);
  });
  it("adds Roborush to a v2 database without touching edited content", () => {
    const fresh = buildSeed("admin@example.invalid");
    const db = structuredClone(store.db);
    db.events = db.events.filter((e) => e.id !== "evt_roborush");
    db.schedule = db.schedule.filter((r) => r.id !== "sch_roborush");
    const meishu = db.events.find((e) => e.id === EVENT_IDS.meishu)!;
    (meishu as unknown as { name: string }).name = "Edited name";
    db.meta = [{ id: "seed", version: 2 } as never];
    expect(migrateSeed(db as never, fresh)).toBe(true);
    expect(db.events.some((e) => e.id === "evt_roborush")).toBe(true);
    expect(db.schedule.some((r) => r.id === "sch_roborush")).toBe(true);
    expect((db.events.find((e) => e.id === EVENT_IDS.meishu) as unknown as { name: string }).name).toBe("Edited name");
    expect(migrateSeed(db as never, fresh)).toBe(false);
  });
});
