import { expect, test } from "@playwright/test";
import { AUTH, noHorizontalOverflow, PUBLIC_ROUTES, watchErrors } from "./helpers";

test.describe("mobile (390px)", () => {
  for (const path of PUBLIC_ROUTES) {
    test(`${path}: no horizontal overflow, no console errors`, async ({ page }) => {
      const w = watchErrors(page);
      await page.goto(path, { waitUntil: "networkidle" });
      await noHorizontalOverflow(page);
      w.expectNone();
    });
  }

  test("header: wordmark on one line, Register hidden, hamburger visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /open menu/i })).toBeVisible();
    await expect(page.locator(".site-header").getByRole("link", { name: /^register$/i })).toBeHidden();
    const h = await page.locator(".brand-mark").evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThan(50);
  });

  test("full-screen menu opens, navigates, locks scroll, and closes with Escape", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /open menu/i }).click();
    const menu = page.getByRole("dialog", { name: /site menu/i });
    await expect(menu).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: /open menu/i }).click();
    await menu.getByRole("link", { name: /^events/i }).click();
    await expect(page).toHaveURL(/\/events$/);
    await expect(menu).toBeHidden();
  });

  test("events search works on mobile", async ({ page }) => {
    await page.goto("/events");
    await page.getByLabel(/search events/i).fill("Presentation");
    await expect(page.getByText(/^1 event matching/)).toBeVisible();
  });
});

test.describe("mobile admin", () => {
  test.use({ storageState: AUTH.admin });
  test("off-canvas sidebar opens from the hamburger and has no overflow", async ({ page }) => {
    await page.goto("/admin");
    await noHorizontalOverflow(page);
    await page.getByRole("button", { name: /open navigation/i }).click();
    await expect(page.getByRole("navigation", { name: "Dashboard" })).toBeVisible();
    await page.getByRole("button", { name: /close navigation/i }).click();
    for (const path of ["/admin/approvals", "/admin/m/events", "/admin/users"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await noHorizontalOverflow(page);
    }
  });
});
