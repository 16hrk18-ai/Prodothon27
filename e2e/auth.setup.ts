import { test as setup, expect } from "@playwright/test";
import { ADMIN, AUTH, COORD_EVENT1, PASSWORD } from "./helpers";

async function login(page: import("@playwright/test").Page, email: string, file: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in|log in|continue/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.context().storageState({ path: file });
}

setup("sign in as Main Admin", async ({ page }) => login(page, ADMIN, AUTH.admin));
setup("sign in as Coordinator (Event 1)", async ({ page }) => login(page, COORD_EVENT1, AUTH.coord));
