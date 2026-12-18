import { test } from "@playwright/test";
import { AUTH } from "./helpers";

/** Not assertions — captures review screenshots into e2e/screenshots (git-ignored). */
const PAGES = ["/", "/about", "/events", "/schedule", "/speakers", "/sponsors", "/faqs", "/contact"];
for (const [name, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
  test.describe(`screenshots ${name}`, () => {
    test.use({ viewport: vp });
    for (const path of PAGES) {
      test(`${name} ${path}`, async ({ page }) => {
        await page.goto(path, { waitUntil: "networkidle" });
        await page.waitForTimeout(2600);
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(500);
        await page.screenshot({ path: `e2e/screenshots/${name}${path === "/" ? "-home" : path.replace(/\//g, "-")}.png`, fullPage: true });
      });
    }
  });
}
test("admin screenshots", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: AUTH.admin, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const p of ["/admin", "/admin/approvals", "/admin/m/events", "/admin/permissions", "/admin/activity"]) {
    await page.goto(p, { waitUntil: "networkidle" });
    await page.screenshot({ path: `e2e/screenshots/admin${p.replace(/\//g, "-")}.png`, fullPage: false });
  }
  await ctx.close();
});
