# Development Handoff — Prodothon 2027

Read this first, then `README.md`. Works in Claude Code, VS Code or Anti-Gravity: no tool-specific files, plain
`npm` scripts, Node version in `.nvmrc`.

## 1. State of the build

Everything in the brief that doesn't depend on an undecided external choice is built and verified. The site was redesigned in v0.3.0: refined typography, an original SVG art layer and a three-theme system (Porcelain Light / Toxic Graphite / Infrared Flame), still inspired by the neon tech-fest reference; architecture, permissions and workflow are unchanged.

| Check | Result |
|---|---|
| `npm run typecheck` | clean |
| `npm test` | 29 / 29 passing |
| `npm run test:e2e` (Playwright) | 82 / 82 passing (v0.3.0) (desktop + 390 px mobile) |
| `npm run build` | succeeds (23 routes) |
| `npm run smoke` (110 HTTP checks) | 110 / 110 passing |
| Browser pass | no horizontal overflow on public pages or sampled admin pages; no console errors; screenshots reviewed |

**Not production-ready until a real backend/auth is wired** (§4). The dev adapter is intentionally simple.

## 2. Feature checklist

Legend: ✅ completed · 🟡 partial · ⛔ blocked on an external decision/asset

### Public site
| Feature | Status | Notes |
|---|---|---|
| Home with hero, ticker, countdown, about, events, schedule, speakers, sponsors, editions, gallery, FAQ, contact, newsletter, CTA | ✅ | 15 sections |
| About, Events (+detail), Workshops (+detail), Schedule, Sponsors, Speakers & judges, Editions, FAQs, Contact, Announcements | ✅ | |
| Per-event external registration button (own Google Docs/Forms URL) | ✅ | URLs are placeholders; set in admin |
| Four sample events only | ✅ | |
| Typography: Plus Jakarta Sans (500/600 headings, sentence case), Inter (body/UI), IBM Plex Mono (small technical labels only) | ✅ | v0.3.0; replaces the oversized uppercase display type |
| Three-theme switcher (radiogroup), persisted, no flash; legacy light/dark values migrate | 🟡 | Default is Toxic Graphite; OS scheme not followed. **The three themes were interpreted from their names** (not defined earlier) — see docs/DESIGN_SYSTEM.md |
| Command-centre hero (SVG HUD, word reveal, parallax), digital countdown, stat panels (real counts only), interactive timeline, modal, animated nav indicator, page transitions, 404 | ✅ | Framer Motion; reduced-motion respected |
| GSAP | 🟡 | Deliberately not used — nothing needed it |
| Reference-site analysis | 🟡 | `REFERENCE_ANALYSIS.md`: text structure verified; visuals **not** verified (host blocked from the sandbox browser) |
| Reduced-motion support | ✅ | |
| Optional sound | 🟡 skipped | Optional; not implemented. Would be off by default with a mute control |
| Responsive layout | ✅ | Verified at 390 px |
| Responsive images (srcset/CDN transforms) | 🟡 | Lazy loading + fixed aspect-ratio boxes only; real srcset depends on storage/CDN |
| SEO: metadata, Open Graph, sitemap, robots, canonical base | ✅ | Needs real `NEXT_PUBLIC_SITE_URL` and real OG image |
| Share buttons, brochure download | ✅ | Brochure is a placeholder PDF |
| Branded 404 / error / loading states | ✅ | Real 404 status on unknown detail slugs (see §6) |
| Contact form + newsletter | ✅ | Validation, honeypot, rate limit, optional Turnstile |
| Analytics | 🟡 | Admin shows an honest empty state; no provider wired, nothing fabricated |
| Official logos / brand assets | ⛔ | Named placeholder slots in `public/brand/` |
| Real event content, dates, speakers, prizes | ⛔ | None invented; all flagged placeholder |

### Admin dashboard
| Feature | Status | Notes |
|---|---|---|
| Login, logout, protected routes | ✅ | Dev auth only |
| Overview (KPIs, upcoming schedule, recent activity) | ✅ | |
| CRUD for all 14 content modules + website settings | ✅ | Generic registry-driven forms |
| Image/PDF upload | ✅ | Dev local storage |
| Draft / published, placeholder flag | ✅ | |
| Registration-links manager | ✅ | |
| Coordinator accounts (individual, Main-Admin-created) | ✅ | |
| Event-scoped + module-scoped permissions, multi-grant | ✅ | |
| Immediate revocation | ✅ | |
| Approval inbox: approve / edit-then-approve / reject / request revision, resubmit | ✅ | Reasons required |
| Edit-conflict note (`baseUpdatedAt`) | ✅ | |
| Activity log with filters + search | ✅ | Append-only |
| Messages inbox + CSV export | ✅ | |
| Server-side permission enforcement | ✅ | Tested |

### Platform / infra
| Feature | Status | Notes |
|---|---|---|
| Provider-independent service layer | ✅ | |
| Dev adapter (JSON file + local uploads) | ✅ | Clearly labelled |
| Supabase / Firebase / Appwrite adapters | ⛔ | Provider undecided; README stubs with mapping guidance |
| Production authentication | ⛔ | Needs provider + college SSO/domain decision |
| Hosting, domain, DNS, SSL | ⛔ | Not decided; guide in §5 |
| `.env.example`, no secrets in source | ✅ | |
| Security headers, CSRF origin check, upload allow-list, URL allow-list | ✅ | |
| Shared (multi-instance) rate limiting | 🟡 | In-memory per process |
| Unit tests | ✅ | |
| Automated browser (E2E) tests | ✅ | Committed Playwright suite (82) + HTTP smoke script (110) |
| Formal WCAG audit / screen-reader testing | 🟡 | Built with a11y practices; not formally audited |
| All required docs | ✅ | |

## 3. Dev credentials (local only)

`.env.example` documents all variables. For local dev copy it to `.env.local`.
Seeded users: `admin@example.invalid` (Main Admin), `coordinator.event1@example.invalid`,
`coordinator.media@example.invalid`; password = `DEV_AUTH_PASSWORD`. The ZIP does **not** contain a real `.env`.
**Never expose the dev login publicly.**

## 4. Next steps to go live (in order)

1. **Decide backend** (Supabase / Firebase / Appwrite). Recommendation: Supabase (Postgres + RLS maps cleanly to the
   grant model and `submissions` history; storage + auth included). Firebase works but needs careful Security Rules for
   scoped grants; Appwrite is fine if self-hosting matters.
2. Implement `DataStore`, `StorageService`, `AuthService` in `src/adapters/<provider>/`, register in
   `src/services/index.ts`, run `npm test` (permission/workflow tests use the store interface).
3. Wire auth (individual accounts, MFA for Main Admin, college domain from config once confirmed). Delete `DEV_*` envs.
4. Create the real Main Admin and coordinators; delete seeded `@example.invalid` users.
5. Replace placeholders: logos (`public/brand/`), OG image, brochure, event content, **each event's Google registration
   URL**, real dates (untick countdown placeholder flag).
6. Set `NEXT_PUBLIC_SITE_URL`, Turnstile keys, analytics provider (optional).
7. Pick hosting + domain, deploy (§5), run `npm run smoke` against staging.
8. Optional: sound toggle, ISR + on-publish revalidation, committed Playwright suite, formal a11y audit.

## 5. Deployment guide

Needs Node 18.18+ (see `.nvmrc`). **Don't assume DNS access**: ask the college IT/web team who controls the domain.

**Build & run**
```bash
npm ci && npm run build && npm start      # PORT env supported; default 3000
```
Vercel/Netlify/any Node host works; set the environment variables below in the host's dashboard (not in files).

**Environment variables** (`.env.example` is authoritative)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (metadata, sitemap, OG). Required in prod |
| `BACKEND_PROVIDER` | `dev` today; `supabase`/`firebase`/`appwrite` once implemented |
| provider keys | Defined by whichever adapter you build (server-only unless prefixed `NEXT_PUBLIC_`) |
| `DEV_MAIN_ADMIN_EMAIL`, `DEV_AUTH_PASSWORD`, `DEV_SESSION_SECRET`, `DEV_DATA_DIR` | Dev adapter only — remove in production |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional bot protection |
| `ANALYTICS_PROVIDER`, `ANALYTICS_SITE_ID` | Optional |

**Domain / DNS** — the final hostname (e.g. a `psgtech.ac.in` subdomain) is **TBC**; don't hard-code it. When known:
- Subdomain → `CNAME` to the host's target (Vercel: `cname.vercel-dns.com`; Netlify: `<site>.netlify.app`), or an `A`
  record to the host's IP if it's a VPS. Apex domains use the host's `A`/`ALIAS` values.
- If the college controls DNS, send IT exactly the record host/type/value the platform shows.
- Add `TXT` verification records if the host asks.

**SSL** — managed hosts issue/renew certificates automatically after DNS resolves. On a VPS use Caddy or
nginx + certbot. The app sets HSTS-friendly headers; enable HSTS at the host once HTTPS is confirmed.

**Staging vs production** — use two deployments with separate env sets and **separate backend projects/databases**.
Staging gets `NEXT_PUBLIC_SITE_URL=<staging url>` and should be `noindex` (set a host-level header or basic auth).
Never point staging at production data. Run `npm run smoke` against staging before promoting.

**Backend URL config** — each adapter reads its own URL/keys from env (e.g. Supabase URL + anon key client-side,
service-role key server-only). Add them to `.env.example` when implementing.

## 6. Known limitations and gotchas

- Dev auth/storage/rate-limit are not production-grade (by design, labelled in UI).
- `/api/media/[name]` serves dev uploads from local disk; ephemeral hosts (Vercel) lose them. Use provider storage.
- JSON file store is single-process; don't run multiple instances against it.
- **Soft-404 trap:** `loading.tsx` at a wide scope makes `notFound()` return HTTP 200 because the response streams
  first. Loading UIs live in `events/(list)` and `workshops/(list)` for this reason; keep detail routes outside them.
- Custom `.btn`/`.icon-btn` CSS overrides Tailwind `hidden`/`lg:hidden` on the same element — wrap instead
  (see `DESIGN_SYSTEM.md`).
- In-memory rate limiters persist per server process: restart the server (and use a fresh data dir) between smoke runs.
- E2E: `npm run test:e2e` starts its own server on :3200 with a throwaway `.data-e2e`; first run needs `npx playwright install chromium` (or `PW_CHROMIUM_PATH`).
- Event times are interpreted as IST (+05:30) for the countdown.
- Pages are `force-dynamic`; revisit caching once a real backend exists.
- ESLint is ignored during `next build` (typecheck + tests are the gate); add a lint config if desired.

## 7. Where to look

| Need | File |
|---|---|
| Add a content module | `src/domain/resources.ts` (+ seed, public page) |
| Change permissions logic | `src/domain/permissions.ts`, tests in `tests/` |
| Change approval flow | `src/domain/workflow.ts` |
| Theme tokens | `src/app/globals.css`, `tailwind.config.ts` |
| Site-wide copy/nav | `src/config/site.ts`, settings in admin |
| Swap backend | `src/services/*`, `src/adapters/README.md` |
