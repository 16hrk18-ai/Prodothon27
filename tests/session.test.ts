import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/auth/session";
import { rateLimit } from "@/lib/ratelimit";
import { isAnnouncementActive, type AnnouncementItem } from "@/domain/content";

process.env.DEV_SESSION_SECRET = "test-secret-test-secret-test-secret";

describe("dev session tokens", () => {
  it("round-trips a valid token", () => {
    expect(verifySessionToken(createSessionToken("usr_1"))).toBe("usr_1");
  });
  it("rejects tampered and expired tokens", () => {
    const t = createSessionToken("usr_1");
    const [p, s] = t.split(".");
    expect(verifySessionToken(`${p}x.${s}`)).toBeNull();
    expect(verifySessionToken(`${Buffer.from(JSON.stringify({ uid: "usr_admin", exp: 9999999999 })).toString("base64url")}.${s}`)).toBeNull();
    expect(verifySessionToken(createSessionToken("usr_1", Date.now() - 9 * 3600_000))).toBeNull();
    expect(verifySessionToken("garbage")).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
  });
});

describe("rate limiter", () => {
  it("blocks after the limit within the window", () => {
    const k = `t-${Math.random()}`;
    expect([1, 2, 3].map(() => rateLimit(k, 3, 1000, 0))).toEqual([true, true, true]);
    expect(rateLimit(k, 3, 1000, 10)).toBe(false);
    expect(rateLimit(k, 3, 1000, 2000)).toBe(true);
  });
});

describe("announcement visibility", () => {
  const a = (o: Partial<AnnouncementItem>) => ({ status: "published", startDate: "", expiryDate: "", ...o }) as AnnouncementItem;
  it("respects status, start and expiry dates", () => {
    expect(isAnnouncementActive(a({}), "2027-01-01")).toBe(true);
    expect(isAnnouncementActive(a({ status: "draft" }), "2027-01-01")).toBe(false);
    expect(isAnnouncementActive(a({ startDate: "2027-02-01" }), "2027-01-01")).toBe(false);
    expect(isAnnouncementActive(a({ expiryDate: "2026-12-31" }), "2027-01-01")).toBe(false);
    expect(isAnnouncementActive(a({ expiryDate: "2027-01-01" }), "2027-01-01")).toBe(true);
  });
});
