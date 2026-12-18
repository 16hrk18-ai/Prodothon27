# Project Blueprint

## 1. Goals

A public website for Prodothon 2027 (PSG College of Technology) plus a private admin dashboard where a Main Admin and
event-scoped Coordinators manage content. Visitors register for each event through that event's **own external Google
Docs/Forms link**; the site never collects registrations, payments or participant accounts.

## 2. Architecture

```
 Browser ──► Next.js App Router (server components + route handlers)
                │
                ├─ src/domain      pure business logic (types, schema, permissions, workflow, seed)
                │      ▲ no I/O, no provider imports
                ├─ src/services    interfaces: DataStore · StorageService · AuthService + provider switch
                │      ▲
                └─ src/adapters    dev (JSON file + local uploads) · supabase/firebase/appwrite (README stubs)
```

Rules that keep the backend swappable:

1. UI and routes import only from `src/services` and `src/domain`, never from `src/adapters/<provider>`.
2. `BACKEND_PROVIDER` selects the adapter in `src/services/index.ts`.
3. Permission and workflow logic lives in `src/domain` and runs server-side regardless of provider.
4. The resource registry (`src/domain/resources.ts`) is the single source for validation, admin forms, permissions
   and the approval diff view. Adding a content module = one registry entry (+ a public page if needed).

## 3. Folder map

```
src/
  app/
    layout.tsx, sitemap.ts, robots.ts, not-found.tsx, globals.css
    (public)/            home, about, events, workshops, schedule, sponsors, speakers,
                         editions, faqs, contact, announcements, error/not-found
    admin/login          sign-in
    admin/(panel)/       overview, m/[resource], approvals, activity, users, permissions,
                         messages, registration-links
    api/admin/*          authenticated JSON routes
    api/public/*         contact + newsletter
    api/media/[name]     dev upload serving
  components/public/     Header, Hero, Countdown, Ticker, Footer, explorers, forms
  components/admin/      AdminShell, ResourceManager, ApprovalsClient, GrantEditor, ...
  design-system/         ThemeProvider (3-theme switcher), art (SVG art layer), Toast, Reveal (+ShapeDivider variants), Modal, BrandMark, ui primitives
  domain/                types, resources, schema, permissions, workflow, users, content, seed, util
  services/              store.ts (interfaces), index.ts (provider switch)
  adapters/              dev/ + provider stubs
  auth/                  session.ts (signed cookie), guard.ts (server guards)
  config/                env.ts, site.ts, brand.ts
  lib/                   ratelimit, turnstile, format, adminListing, adminClient
public/                  placeholders/, brand/ (logo slots), brochure/, favicon
tests/                   permissions, workflow, session
e2e/                     Playwright specs (public, nav, events, forms, interactive, admin, workflow, responsive, screenshots)
scripts/                 smoke.mjs, reset-dev-data.mjs
playwright.config.ts     E2E config (own server on :3200, throwaway data dir)
```

## 4. Page map

**Public** — `/` (hero, countdown, ticker, about, events, schedule, speakers, sponsors, editions, gallery, FAQ, contact,
newsletter, CTA) · `/about` · `/events` · `/events/[slug]` · `/workshops` · `/workshops/[slug]` · `/schedule` ·
`/sponsors` · `/speakers` · `/editions` · `/faqs` · `/contact` · `/announcements` · `/sitemap.xml` · `/robots.txt` ·
branded 404 and error pages.

**Admin** (`/admin/...`) — login · overview · one manager per content module (`m/<resource>`) · registration links ·
approval inbox · activity log · coordinators (users) · permissions · messages inbox.

## 5. Rendering

Pages are `force-dynamic` because content comes from the store at request time and drafts/approvals must show
immediately. When a real backend is attached, consider ISR with on-publish revalidation (see handoff doc).

## 6. Security posture (summary)

Server-side permission checks on every mutation; HMAC-signed HttpOnly session cookie; user re-read each request
(instant revocation); origin check on mutations; rate limits on login/forms; honeypot + optional Turnstile; URL
scheme allow-list; upload type/size allow-list with random names; security headers in `next.config.mjs`.
Details: `AUTH_AND_PERMISSIONS.md`.
