import { defineConfig } from "@playwright/test";

/**
 * End-to-end suite. Starts the PRODUCTION build on its own port with a throwaway dev data directory,
 * so run `npm run build` first (the `test:e2e` script does). Rate limiters are per-process, so each run gets a fresh server.
 *
 * Optional: PW_CHROMIUM_PATH points at an already-installed Chromium (used in sandboxes without `playwright install`).
 */
const PORT = 3200;
export const E2E_PASSWORD = "e2e-dev-password";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  reporter: [["list"]],
  outputDir: "e2e/.results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  webServer: {
    command: `node -e "require('fs').rmSync('.data-e2e',{recursive:true,force:true})" && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/robots.txt`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      DEV_DATA_DIR: ".data-e2e",
      DEV_AUTH_PASSWORD: E2E_PASSWORD,
      DEV_SESSION_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e",
      DEV_MAIN_ADMIN_EMAIL: "admin@example.invalid",
    },
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    { name: "desktop", testIgnore: [/auth\.setup\.ts/, /responsive\.spec\.ts/], use: { viewport: { width: 1440, height: 900 } }, dependencies: ["setup"] },
    { name: "mobile", testMatch: /responsive\.spec\.ts/, use: { viewport: { width: 390, height: 844 }, hasTouch: true }, dependencies: ["desktop"] },
  ],
});
