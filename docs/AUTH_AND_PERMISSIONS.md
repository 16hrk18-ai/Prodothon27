# Auth & Permissions

## Roles

| Role | Can do |
|---|---|
| **Main Admin** | Everything: edit/publish content directly, review submissions, manage coordinators and permissions, view activity log, edit website settings, read messages |
| **Coordinator** | Only what their grants allow. Every change is *proposed*; nothing they do goes public until the Main Admin approves it |

Rules enforced in code (`src/domain/permissions.ts`, `workflow.ts`, `users.ts`) and covered by tests:

- No public coordinator sign-up. Only the Main Admin creates users, and the role is **forced to `coordinator`** on creation.
- No shared coordinator accounts — one record per person/email.
- Grants: `{ module, scope: "all" | "events", eventIds[] }`. A person may hold many grants (multi-responsibility).
- Event scoping: items link to an event via `eventField` (`"self"` for events, else `eventId`). `canProposeChange`
  checks **both the existing and the proposed event**, so an item cannot be moved to an event the user doesn't hold.
- Creating events requires an `"all"` grant on `events`.
- Admin-only modules (`settings`, plus users/permissions/activity/approvals) can never be granted. `sanitizeGrants`
  strips unsafe or unknown grants on write.
- Revocation is immediate: the session cookie only carries `uid` + expiry, and the user record is re-read on **every**
  request. Deactivating or deleting a user ends access on their next request.
- Every check runs server-side in route handlers/domain functions. Hiding a nav item in the UI is cosmetic only.

## Dev authentication (current) — NOT production-secure

- Sign in with an **authorised email** (must exist in `users` and be active) **plus a single shared password**
  (`DEV_AUTH_PASSWORD`). This exists purely so the app can be exercised end to end.
- Session: HMAC-SHA256-signed, HttpOnly, SameSite=Lax cookie `prodothon_admin`, 8 h, `Secure` in production.
  Secret: `DEV_SESSION_SECRET`.
- Mutating admin routes check `Origin` against `Host` (CSRF defence). Cross-origin requests get 403.
- Login rate limit: 10 attempts / 10 min / IP. Contact & newsletter: 5 / 10 min / IP. **In-memory, per process.**
- Constant-time comparisons for password and signature.
- The admin UI shows a "development backend — not production-secure" banner on every page.
- `.env.local` ships only on the author's machine. Never deploy the dev adapter on the public internet with default values.

## Moving to production auth

Pick one provider, implement `AuthService` + `DataStore` + `StorageService` (`src/services/store.ts`), register it in
`src/services/index.ts`, and set `BACKEND_PROVIDER`. Requirements:

1. **Individual credentials** (email magic link/OTP, or Google/SSO restricted to the college domain **once confirmed**).
   Do not hard-code a domain; read it from config. MFA for the Main Admin.
2. Map the provider identity to a `users` record (email → role/grants). Unknown emails must be rejected.
3. Keep re-checking `active` + grants on each request (or on short-lived tokens) so revocation stays immediate.
4. Mirror the permission model in the database layer too (Supabase RLS / Firebase Security Rules / Appwrite
   permissions) so a leaked client key can't bypass the app.
5. Move rate limiting to a shared store (Redis/Upstash/edge) if running more than one instance.
6. Store uploads in provider storage/CDN; keep the type/size allow-list and random naming.
7. Remove `DEV_*` variables from the production environment.

Provider notes are in `src/adapters/{supabase,firebase,appwrite}/README.md`. **The backend choice is still open.**

## Public-form protections

Honeypot field (`website`), server-side Zod validation, per-IP rate limit, optional Cloudflare Turnstile
(`TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; skipped when unset). No participant data is collected
beyond contact-form and newsletter entries.

## Permission test coverage

`tests/permissions.test.ts` (10) and `tests/workflow.test.ts` (15) cover scoping, cross-event moves, admin-only
modules, role forcing, approval/reject/revision rules, resubmission by author only, slug uniqueness, and in-use
category deletion. `scripts/smoke.mjs` re-verifies the same over HTTP, including immediate revocation.
