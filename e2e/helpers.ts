import { expect, type Page } from "@playwright/test";

export const PASSWORD = "e2e-dev-password";
export const ADMIN = "admin@example.invalid";
export const COORD_EVENT1 = "coordinator.event1@example.invalid";
export const COORD_MEDIA = "coordinator.media@example.invalid";
export const AUTH = { admin: "e2e/.auth/admin.json", coord: "e2e/.auth/coord.json" };

export const PUBLIC_ROUTES = ["/", "/about", "/events", "/workshops", "/schedule", "/speakers", "/sponsors", "/editions", "/faqs", "/contact", "/announcements"];

/** Collects console errors / uncaught exceptions for a page. Call `.expectNone()` at the end of a test. */
export function watchErrors(page: Page, ignore: RegExp[] = []) {
  const errors: string[] = [];
  page.on("console", (m) => {
    // an in-flight Next.js link prefetch aborted by a fast navigation is browser noise, not an app error
    if (m.type() === "error" && !/Failed to fetch RSC payload/.test(m.text()) && !ignore.some((r) => r.test(m.text()))) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  return { expectNone: () => expect(errors, `console errors:\n${errors.join("\n")}`).toEqual([]) };
}

export async function noHorizontalOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, "horizontal overflow (px)").toBeLessThanOrEqual(1);
}
