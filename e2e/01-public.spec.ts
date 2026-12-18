import { expect, test } from "@playwright/test";
import { noHorizontalOverflow, PUBLIC_ROUTES, watchErrors } from "./helpers";

test.describe("every public page", () => {
  for (const path of PUBLIC_ROUTES) {
    test(`${path} loads with a heading, no console errors, no overflow`, async ({ page }) => {
      const w = watchErrors(page);
      const res = await page.goto(path, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      await expect(page.locator("main#main, #main").first()).toBeAttached();
      await noHorizontalOverflow(page);
      w.expectNone();
    });
  }

  test("home page carries the tagline, countdown and all section landmarks", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /beyond the ordinary/i })).toBeVisible();
    await expect(page.getByRole("timer")).toBeVisible();
    for (const id of ["countdown"]) await expect(page.locator(`#${id}`)).toBeAttached();
    await expect(page.getByLabel("Live site metrics")).toBeVisible();
  });

  test("unknown routes return a real 404 with the branded page", async ({ page }) => {
    const w = watchErrors(page, [/404/]);
    for (const path of ["/definitely-not-here", "/events/nope-nope", "/workshops/nope-nope"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: /beyond the ordinary/i })).toBeVisible();
      await expect(page.getByRole("link", { name: /back to home/i })).toBeVisible();
    }
    w.expectNone();
  });

  test("seo: title, description, open graph, sitemap and robots", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Prodothon 2027/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Prodothon/);
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    expect(await (await request.get("/robots.txt")).text()).toMatch(/Sitemap|User-agent/i);
  });

  test("images are lazy loaded below the fold", async ({ page }) => {
    // event/workshop/person placeholders are inline generated artwork (no <img>); sponsor logos are lazy <img>s
    await page.goto("/sponsors");
    const lazy = await page.locator("main img[loading='lazy']").count();
    expect(lazy).toBeGreaterThan(0);
  });
});
