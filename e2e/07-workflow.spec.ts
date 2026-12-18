import { expect, test } from "@playwright/test";
import { AUTH } from "./helpers";

/**
 * Coordinator proposes → nothing public changes → Main Admin requests revision → coordinator resubmits →
 * Main Admin approves → change goes public. Serial: each step depends on the one before.
 */
test.describe.serial("approval workflow", () => {
  const stamp = `E2E edit ${Date.now()}`;
  const revised = `${stamp} (revised)`;

  test("coordinator submits an edit; it is pending and NOT public", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: AUTH.coord });
    const page = await ctx.newPage();
    await page.goto("/admin/m/events");
    await page.getByRole("row", { name: /Presentation/ }).getByRole("button", { name: /edit/i }).click();
    await page.getByLabel(/short description/i).fill(stamp);
    await page.getByRole("button", { name: /submit for approval/i }).click();
    await expect(page.getByText(/submitted for approval/i)).toBeVisible();
    await page.goto("/admin/approvals");
    await expect(page.getByRole("heading", { name: /my submissions/i })).toBeVisible();
    await expect(page.getByText(/pending/i).first()).toBeVisible();
    await ctx.close();

    const pub = await browser.newContext();
    const pp = await pub.newPage();
    await pp.goto("/events");
    await expect(pp.getByText(stamp)).toHaveCount(0);
    await pub.close();
  });

  test("Main Admin reviews the diff and requests a revision (reason required)", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: AUTH.admin });
    const page = await ctx.newPage();
    await page.goto("/admin/approvals");
    await page.getByRole("button", { name: /view/i }).first().click();
    const dlg = page.getByRole("dialog");
    await expect(dlg.getByText(/previous vs proposed/i)).toBeVisible();
    await expect(dlg.getByText(stamp)).toBeVisible();
    await dlg.getByRole("button", { name: /request revision/i }).click();
    await expect(dlg.getByRole("button", { name: /send revision request/i })).toBeDisabled();
    await dlg.getByLabel(/what should be revised/i).fill("Please add the word revised.");
    await dlg.getByRole("button", { name: /send revision request/i }).click();
    await expect(page.getByText(/revision/i).first()).toBeVisible();
    await ctx.close();
  });

  test("coordinator sees the reason and resubmits", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: AUTH.coord });
    const page = await ctx.newPage();
    await page.goto("/admin/approvals");
    await page.getByRole("button", { name: /view/i }).first().click();
    const dlg = page.getByRole("dialog");
    await expect(dlg.locator(".panel-solid", { hasText: "Reviewer note" })).toContainText("Please add the word revised.");
    await dlg.getByRole("button", { name: /revise & resubmit/i }).click();
    await dlg.getByLabel(/short description/i).fill(revised);
    await dlg.getByRole("button", { name: /resubmit for approval/i }).click();
    await expect(page.getByText(/pending/i).first()).toBeVisible();
    await ctx.close();
  });

  test("Main Admin approves; the change goes public and is logged", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: AUTH.admin });
    const page = await ctx.newPage();
    await page.goto("/admin/approvals");
    await page.getByRole("button", { name: /view/i }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: /approve & publish/i }).click();
    await expect(page.getByText(/approved|published/i).first()).toBeVisible();

    const pub = await browser.newContext();
    const pp = await pub.newPage();
    await pp.goto("/events");
    await expect(pp.getByText(revised)).toBeVisible();
    await pub.close();

    await page.goto("/admin/activity");
    await expect(page.locator("table").getByText(/approve/i).first()).toBeVisible();
    await ctx.close();
  });

  test("Main Admin edits website settings directly and it is public immediately", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: AUTH.admin });
    const page = await ctx.newPage();
    await page.goto("/admin/m/settings");
    const v = `Venue ${Date.now()}`;
    await page.getByLabel(/venue/i).first().fill(v);
    await page.getByRole("button", { name: /save settings/i }).click();
    await expect(page.getByText(/settings saved/i)).toBeVisible();
    const pub = await browser.newContext();
    const pp = await pub.newPage();
    await pp.goto("/");
    await expect(pp.getByText(v).first()).toBeVisible();
    await pub.close();
    await ctx.close();
  });
});
