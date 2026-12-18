# Prodothon 2027 — Website

> **Neon futuristic / digital innovation command-centre** design. See `docs/DESIGN_SYSTEM.md` and `REFERENCE_ANALYSIS.md`.

Public website and private admin dashboard for **Prodothon 2027**, organised by **PSG College of Technology**.
Tagline: **BEYOND THE ORDINARY.**

> ⚠️ **Development backend.** Out of the box the app runs on a JSON-file data store and a shared-password dev login.
> Both are clearly labelled in the UI and are **not production-secure**. Pick and wire a real backend before launch
> (see `docs/AUTH_AND_PERMISSIONS.md` and `src/adapters/README.md`).

## Stack

- Next.js 14 (App Router) · React 18 · TypeScript (strict) · Tailwind CSS 3 · Framer Motion
- Zod validation · Vitest unit tests · **Playwright E2E** · self-hosted fonts (Plus Jakarta Sans, Inter, IBM Plex Mono) · three switchable themes (Porcelain Light, Toxic Graphite, Infrared Flame)
- Backend-independent service layer (`DataStore`, `StorageService`, `AuthService`) with a dev adapter

## Quick start

```bash
nvm use                      # Node version from .nvmrc
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

Admin: `http://localhost:3000/admin/login`

Dev sign-in = an authorised email + the shared `DEV_AUTH_PASSWORD` from your `.env.local`.
Seeded dev users (all `@example.invalid`, placeholders):

| Email | Role | Scope |
|---|---|---|
| `admin@example.invalid` (= `DEV_MAIN_ADMIN_EMAIL`) | Main Admin | everything |
| `coordinator.event1@example.invalid` | Coordinator | Events + Schedule for *Sample Event 1* only |
| `coordinator.media@example.invalid` | Coordinator | Gallery, Sponsors, Announcements (all) |

Change or delete these before any shared deployment.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (permissions, workflow, session) |
| `npm run test:e2e` | Build, then run the Playwright suite (85 tests, desktop + mobile; starts its own server on :3200). Set `PW_CHROMIUM_PATH` to use a pre-installed Chromium, otherwise run `npx playwright install chromium` once |
| `npm run smoke` | 110-check HTTP smoke test against a running server on port 3100 (see below) |
| `npm run seed:reset` | Delete the dev data directory so seed data is recreated |

Smoke test recipe (use a fresh data dir; rate limiters are in-memory per process):

```bash
npm run build
export DEV_AUTH_PASSWORD=choose-a-dev-password
DEV_DATA_DIR=.data-smoke npx next start -p 3100 &
DEV_AUTH_PASSWORD=$DEV_AUTH_PASSWORD npm run smoke
```

## Documentation

| File | Contents |
|---|---|
| `REFERENCE_ANALYSIS.md` | What was verified about the reference site vs. design assumptions |
| `DEVELOPMENT_HANDOFF.md` | **Start here.** State of the build, feature checklist, deployment, next steps |
| `docs/PROJECT_BLUEPRINT.md` | Architecture, folder map, page map |
| `docs/DESIGN_SYSTEM.md` | Palette, type, components, motion |
| `docs/DATABASE_SCHEMA.md` | Collections, fields, relationships |
| `docs/AUTH_AND_PERMISSIONS.md` | Roles, grants, dev auth, production auth guidance |
| `docs/ADMIN_WORKFLOW.md` | Propose → review → publish, activity log |
| `docs/API_DOCUMENTATION.md` | Every HTTP route |
| `TODO.md` · `CHANGELOG.md` | Open work · history |

## Important rules baked into the code

- No participant registration, payments or accounts. Each event links to its **own external Google Docs/Forms** URL.
- Only the Main Admin publishes. Coordinator edits become pending submissions; permissions are checked server-side.
- All official content is a clearly flagged placeholder until supplied. Nothing official is invented.
- Secrets live only in environment variables. `.env.example` documents them; real `.env*` files are git-ignored.
