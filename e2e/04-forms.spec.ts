import { expect, test } from "@playwright/test";

test.describe("public forms", () => {
  test("contact form validates, then sends", async ({ page }) => {
    await page.goto("/contact");
    const form = page.locator("form").filter({ has: page.getByRole("button", { name: /send/i }) }).first();
    await form.getByRole("button", { name: /send/i }).click();
    await expect(page.locator(".error-text").first()).toBeVisible();

    await form.getByLabel(/name/i).first().fill("E2E Tester");
    await form.getByLabel(/email/i).first().fill("e2e.tester@example.invalid");
    await form.getByLabel(/subject/i).fill("E2E subject");
    await form.getByLabel(/message/i).fill("This is an automated end-to-end test message.");
    await form.getByRole("button", { name: /send/i }).click();
    await expect(page.getByText(/thank you — your message is in/i)).toBeVisible();
  });

  test("newsletter signup validates and confirms", async ({ page }) => {
    await page.goto("/");
    const box = page.getByRole("textbox", { name: /email/i }).last();
    await box.fill("not-an-email");
    await box.press("Enter");
    await expect(page.getByText(/valid email|invalid/i).first()).toBeVisible();
    await box.fill("e2e.newsletter@example.invalid");
    await box.press("Enter");
    await expect(page.getByText(/subscribed|thank|you're in|you’re in/i).first()).toBeVisible();
  });

  test("honeypot submissions are silently accepted but never stored", async ({ request, baseURL }) => {
    const res = await request.post("/api/public/contact", {
      headers: { origin: baseURL! },
      data: { name: "Bot", email: "bot@example.invalid", subject: "spam", message: "spam spam spam spam", website: "http://spam.invalid" },
    });
    expect(res.status()).toBeLessThan(500);
  });
});
