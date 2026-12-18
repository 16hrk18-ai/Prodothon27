import { expect, test } from "@playwright/test";

test.describe("navigation and theme", () => {
  test("desktop nav links navigate and mark the current page", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("link", { name: "Events" }).click();
    await expect(page).toHaveURL(/\/events$/);
    await expect(nav.getByRole("link", { name: "Events" })).toHaveAttribute("aria-current", "page");
    await nav.getByRole("link", { name: "Schedule" }).click();
    await expect(page).toHaveURL(/\/schedule$/);
    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
  });

  test("'More' menu opens, lists the remaining pages, and closes on Escape", async ({ page }) => {
    await page.goto("/");
    const more = page.getByRole("button", { name: /^More/ });
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator("#more-menu");
    await expect(menu.getByRole("link")).not.toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await more.click();
    await menu.getByRole("link").first().click();
    await expect(page).not.toHaveURL(/\/$/);
  });

  test("three-theme switcher: default graphite, switches to porcelain and flame, persists across reload, migrates legacy values", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "graphite");
    await expect(page.getByRole("radiogroup", { name: /colour theme/i }).first()).toBeVisible();
    await page.getByRole("radio", { name: "Porcelain Light" }).first().click();
    await expect(html).toHaveAttribute("data-theme", "porcelain");
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "porcelain");
    await expect(page.getByRole("radio", { name: "Porcelain Light" }).first()).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: "Infrared Flame" }).first().click();
    await expect(html).toHaveAttribute("data-theme", "flame");
    // v0.2 saved values are migrated
    await page.evaluate(() => localStorage.setItem("prodothon-theme", "light"));
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "porcelain");
    await page.evaluate(() => localStorage.setItem("prodothon-theme", "dark"));
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "graphite");
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/about");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: /skip to content/i })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("reduced motion: hero content is immediately visible", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.getByRole("link", { name: /explore events/i }).first()).toBeVisible();
    await expect(page.locator(".hero-info")).toHaveCSS("opacity", "1");
    await ctx.close();
  });
});
