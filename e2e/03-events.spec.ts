import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

test.describe("events: search, filters, detail", () => {
  test("lists the six events", async ({ page }) => {
    await page.goto("/events");
    await expect(page.getByText(/^6 events$/)).toBeVisible();
  });

  test("search narrows results and shows an empty state when nothing matches", async ({ page }) => {
    await page.goto("/events");
    const search = page.getByLabel(/search events/i);
    await search.fill("Presentation");
    await expect(page.getByText(/^1 event matching/)).toBeVisible();
    await search.fill("zzzz-no-such-event");
    await expect(page.getByText(/no events match/i).first()).toBeVisible();
    await search.fill("");
    await expect(page.getByText(/^6 events$/)).toBeVisible();
  });

  test("category chips filter and 'All' resets", async ({ page }) => {
    await page.goto("/events");
    const group = page.getByRole("group", { name: /filter by category/i });
    const chips = group.getByRole("button");
    expect(await chips.count()).toBeGreaterThan(2);
    await chips.nth(1).click();
    await expect(chips.nth(1)).toHaveAttribute("aria-pressed", "true");
    const filtered = await page.getByText(/^\d+ events?/).first().innerText();
    expect(filtered).not.toMatch(/^6 events/);
    await group.getByRole("button", { name: "All" }).click();
    await expect(page.getByText(/^6 events$/)).toBeVisible();
  });

  test("event detail: all required fields and an external registration link", async ({ page }) => {
    const w = watchErrors(page);
    await page.goto("/events");
    await page.getByRole("link", { name: /Paper \/ Project Presentation/ }).first().click();
    await expect(page).toHaveURL(/\/events\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Paper / Project Presentation");
    for (const label of [/rules/i, /team size/i, /venue/i, /coordinator/i]) {
      await expect(page.getByText(label).first()).toBeVisible();
    }
    const reg = page.getByRole("link", { name: /register/i }).filter({ hasNot: page.locator("nav") }).last();
    await expect(reg).toHaveAttribute("href", /^https:\/\//);
    await expect(reg).toHaveAttribute("target", "_blank");
    await expect(reg).toHaveAttribute("rel", /noopener/);
    w.expectNone();
  });

  test("home featured card navigates to the event page", async ({ page }) => {
    await page.goto("/");
    await page.locator("#feat-title").scrollIntoViewIfNeeded();
    await page.locator("section[aria-labelledby='feat-title'] a[href^='/events/']").first().click();
    await expect(page).toHaveURL(/\/events\/[a-z0-9-]+$/);
  });
});
