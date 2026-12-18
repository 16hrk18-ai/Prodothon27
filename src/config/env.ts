/** Central, typed access to environment variables. Server-side only. */

export const env = {
  get backendProvider() {
    return (process.env.BACKEND_PROVIDER || "dev").toLowerCase();
  },
  get siteUrl() {
    return (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  },
  get devMainAdminEmail() {
    return (process.env.DEV_MAIN_ADMIN_EMAIL || "admin@example.invalid").toLowerCase();
  },
  get devAuthPassword() {
    return process.env.DEV_AUTH_PASSWORD || "";
  },
  get devSessionSecret() {
    return process.env.DEV_SESSION_SECRET || "";
  },
  get devDataDir() {
    return process.env.DEV_DATA_DIR || ".data";
  },
  get turnstileSecret() {
    return process.env.TURNSTILE_SECRET_KEY || "";
  },
  get secureCookies() {
    return env.siteUrl.startsWith("https://");
  },
  get analyticsConfigured() {
    return !!(process.env.ANALYTICS_PROVIDER && process.env.ANALYTICS_SITE_ID);
  },
};
