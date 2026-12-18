import { expect, test } from "@playwright/test";
import { watchErrors, AUTH } from "./helpers";

test.describe("home radar", () => {
  test("every dot is an event link and clicking one opens its page", async ({ page }) => {
    const w = watchErrors(page);
    await page.goto("/");
    const dots = page.locator("a.rdot");
    await expect(dots).toHaveCount(6);
    await expect(dots.first()).toHaveAttribute("href", /^\/events\/[a-z0-9-]+$/);
    await dots.first().focus();
    await expect(page.locator(".radar-readout")).toContainText(/Event 0\d/);
    await dots.nth(2).click();
    await expect(page).toHaveURL(/\/events\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    w.expectNone();
  });
});

test.describe("event detail content", () => {
  test("shows real rounds, scoring and people", async ({ page }) => {
    await page.goto("/events/crack-it-track-it");
    await expect(page.getByText(/Secret Number Code/).first()).toBeVisible();
    await expect(page.getByText(/Pipe Track Challenge/).first()).toBeVisible();
    await expect(page.getByText(/Jayantan/).first()).toBeVisible();
    await page.goto("/workshops/gishnu-gears-workshop");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Gishnu/);
  });
});

test.describe("Roborush + legacy links", () => {
  test("Roborush page shows rounds, sample arena figures and coordinators", async ({ page }) => {
    await page.goto("/events/roborush");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Roborush");
    await expect(page.getByText(/Endurance Loop/).first()).toBeVisible();
    await expect(page.getByText(/Obstacle Detection and Avoidance/).first()).toBeVisible();
    await expect(page.getByRole("img", { name: /sample arena/i }).first()).toBeAttached();
    await expect(page.getByText(/Nimalan E/).first()).toBeVisible();
  });
  test("old sample URLs redirect to the real event instead of a 404", async ({ page }) => {
    await page.goto("/events/sample-event-1");
    await expect(page).toHaveURL(/\/events\/paper-project-presentation$/);
    await page.goto("/workshops/sample-workshop-1");
    await expect(page).toHaveURL(/\/workshops\/gishnu-gears-workshop$/);
  });
  test("404 page offers links to the events", async ({ page }) => {
    const res = await page.goto("/events/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("navigation", { name: "Events" }).getByRole("link", { name: "Roborush" })).toBeVisible();
  });
});

test.describe("admin images", () => {
  test.use({ storageState: AUTH.admin });
  test("images page is reachable by the main admin", async ({ page }) => {
    await page.goto("/admin/media");
    await expect(page.getByRole("heading", { name: /images/i }).first()).toBeVisible();
    await expect(page.getByRole("tab", { name: /gallery/i })).toBeVisible();
  });
});
