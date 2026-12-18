import { expect, test } from "@playwright/test";
import { AUTH, COORD_MEDIA, PASSWORD, watchErrors } from "./helpers";

test.describe("admin access control (no stored session)", () => {
  test("dashboard redirects to login; API answers 401", async ({ page, request }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    expect((await request.get("/api/admin/users")).status()).toBe(401);
  });

  test("wrong password and unauthorised email are rejected with a generic message", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("admin@example.invalid");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: /sign in|log in|continue/i }).click();
    await expect(page.locator("#li-err")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
    await page.getByLabel("Email").fill("stranger@example.invalid");
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: /sign in|log in|continue/i }).click();
    await expect(page.locator("#li-err")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("Main Admin dashboard", () => {
  test.use({ storageState: AUTH.admin });

  test("overview shows KPIs, nav for every module, and the dev-backend warning", async ({ page }) => {
    const w = watchErrors(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: /overview/i })).toBeVisible();
    await expect(page.getByText(/not production-secure/i)).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Dashboard" });
    for (const name of ["Approval inbox", "Activity log", "Events", "Registration links", "Event categories", "Schedule", "Workshops", "Announcements", "FAQs", "Speakers", "Judges", "Sponsors", "Organising team", "Gallery"]) {
      await expect(nav.getByRole("link", { name: new RegExp(name) }).first(), name).toBeVisible();
    }
    w.expectNone();
  });

  test("every admin page opens without errors", async ({ page }) => {
    const w = watchErrors(page);
    for (const path of ["/admin/approvals", "/admin/activity", "/admin/users", "/admin/permissions", "/admin/messages", "/admin/registration-links", "/admin/m/events", "/admin/m/categories", "/admin/m/schedule", "/admin/m/workshops", "/admin/m/speakers", "/admin/m/judges", "/admin/m/sponsors", "/admin/m/announcements", "/admin/m/gallery", "/admin/m/editions", "/admin/m/faqs", "/admin/m/contacts", "/admin/m/team", "/admin/m/brochure", "/admin/m/settings"]) {
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1 }).first(), path).toBeVisible();
    }
    w.expectNone();
  });

  test("events: URL validation rejects javascript: links in the editor", async ({ page }) => {
    await page.goto("/admin/m/events");
    await page.getByRole("row", { name: /Presentation/ }).getByRole("button", { name: /edit/i }).click();
    await page.getByLabel(/registration url/i).fill("javascript:alert(1)");
    await page.getByRole("button", { name: /^save$/i }).click();
    await expect(page.locator(".error-text").first()).toBeVisible();
    await page.getByRole("button", { name: /cancel/i }).click();
  });

  test("sign out returns to login and ends the session", async ({ browser }) => {
    // use a throwaway context so the shared admin session stays valid for other tests
    const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const p = await ctx.newPage();
    await p.goto("/admin/login");
    await p.getByLabel("Email").fill("admin@example.invalid");
    await p.getByLabel("Password").fill(PASSWORD);
    await p.getByRole("button", { name: /sign in|log in|continue/i }).click();
    await expect(p).toHaveURL(/\/admin$/);
    await p.getByRole("button", { name: /sign out/i }).click();
    await expect(p).toHaveURL(/\/admin\/login/);
    await p.goto("/admin");
    await expect(p).toHaveURL(/\/admin\/login/);
    await ctx.close();
  });
});

test.describe("Coordinator permissions (Event 1 only)", () => {
  test.use({ storageState: AUTH.coord });

  test("sees only their event, no admin-only modules", async ({ page, request, baseURL }) => {
    await page.goto("/admin/m/events");
    await expect(page.getByRole("row", { name: /Presentation/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /Stick It/ })).toHaveCount(0);
    const nav = page.getByRole("navigation", { name: "Dashboard" });
    await expect(nav.getByRole("link", { name: /Users|Coordinators|Permissions|Activity log|Website settings/ })).toHaveCount(0);

    // Server-side enforcement, independent of the UI.
    const origin = { origin: baseURL! };
    expect((await request.patch("/api/admin/resources/events/evt_stick", { headers: origin, data: { name: "hijack" } })).status()).toBe(403);
    expect((await request.get("/api/admin/users")).status()).toBe(403);
    expect((await request.get("/api/admin/activity")).status()).toBe(403);
    expect((await request.patch("/api/admin/resources/settings/site", { headers: origin, data: { tagline: "x" } })).status()).toBe(403);
    expect((await request.post("/api/admin/submissions/anything", { headers: origin, data: { decision: "approve" } })).status()).toBeGreaterThanOrEqual(403);
    const gallery = await page.goto("/admin/m/gallery");
    expect(gallery?.status()).toBe(404);
  });

  test("a coordinator cannot reach the Main Admin pages", async ({ page }) => {
    for (const path of ["/admin/users", "/admin/permissions", "/admin/activity"]) {
      const res = await page.goto(path);
      const redirected = !new URL(page.url()).pathname.startsWith(path);
      expect(redirected || (res?.status() ?? 200) >= 403, path).toBe(true);
    }
  });
});

test("a second coordinator (media) is limited to their own modules", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(COORD_MEDIA);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in|log in|continue/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  expect((await page.goto("/admin/m/gallery"))?.status()).toBe(200);
  expect((await page.goto("/admin/m/events"))?.status()).toBe(404);
  expect((await ctx.request.get(`${baseURL}/api/admin/resources/events`)).status()).toBeGreaterThanOrEqual(403);
  await ctx.close();
});
