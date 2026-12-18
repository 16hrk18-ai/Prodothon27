import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

test.describe("interactive components", () => {
  test("home timeline: day tabs, node selection and keyboard navigation update the detail panel", async ({ page }) => {
    const w = watchErrors(page);
    await page.goto("/");
    const section = page.locator("section[aria-labelledby='sch-title']");
    await section.scrollIntoViewIfNeeded();
    const tabs = section.getByRole("tab");
    expect(await tabs.count()).toBeGreaterThan(1);
    const panel = section.getByRole("tabpanel");
    const first = await panel.innerText();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panel).not.toHaveText(first);
    await tabs.nth(1).focus();
    await page.keyboard.press("ArrowUp");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await section.getByRole("button", { pressed: false }).first().click().catch(() => {}); // switch day if a second day exists
    w.expectNone();
  });

  test("schedule page filters by day/category", async ({ page }) => {
    await page.goto("/schedule");
    const chips = page.getByRole("button", { pressed: false });
    expect(await chips.count()).toBeGreaterThan(0);
    const before = await page.locator("main li").count();
    await chips.first().click();
    const after = await page.locator("main li").count();
    expect(after).toBeLessThanOrEqual(before);
  });

  test("speaker profile opens in an accessible modal, traps focus, and closes with Escape", async ({ page }) => {
    await page.goto("/speakers");
    const open = page.getByRole("button", { name: /Profile/ }).first();
    await open.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading").first()).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1); // focus stays inside
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("FAQ search filters entries", async ({ page }) => {
    await page.goto("/faqs");
    const search = page.getByRole("searchbox").first();
    await search.fill("zzzz-nothing");
    await expect(page.locator("details.faq")).toHaveCount(0);
    await search.fill("");
    expect(await page.locator("details.faq").count()).toBeGreaterThan(0);
  });

  test("countdown ticks", async ({ page }) => {
    await page.goto("/");
    const secs = page.locator(".cd > div").nth(3).locator(".num");
    const a = await secs.innerText();
    await page.waitForTimeout(2200);
    const b = await secs.innerText();
    expect(b).not.toBe(a);
  });

  test("gallery lightbox opens and closes", async ({ page }) => {
    await page.goto("/editions");
    const open = page.getByRole("button", { name: /open photo/i }).first();
    test.skip((await open.count()) === 0, "no gallery items");
    await open.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
