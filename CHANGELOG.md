# Changelog

## 0.4.1 — Roborush, 404 hardening

- Added the **Roborush** event (2 rounds, rules, scoring, sample-arena figures, coordinators) with a robot illustration. Existing databases get it automatically (seed v3; nothing edited is overwritten).
- New optional event field **Figures / diagrams** ("image | caption" per line) with a "Sample arena & figures" section on the event page.
- Old sample URLs (`/events/sample-event-1` …) now redirect to the real events instead of showing a 404.
- 404 pages list the events as quick links.
- Dev store: a read-only filesystem no longer breaks the seed step (serves from memory; admin writes still fail loudly).
- Tests: vitest 31, smoke 112, Playwright 88.

## 0.4.0 — Real event content, interactive radar, image manager

### Added
- Real details for 5 events (Production Meishu, Paper/Project Presentation, CAD Master Challenge, Crack It! Track It!,
  Stick It! Structure It!) and the Gishnu Gears workshop: rounds, rules, suggested topics, scoring, faculty and student coordinators.
- Home-page radar (`EventRadar`): each dot is an event; the beam highlights each event name as it sweeps; click/Enter opens the event page.
  Hover/focus pauses on that event; reduced motion shows a static, still-clickable radar.
- New designs: event strip, day rail, event directory by day, workshop spotlight, per-event motif art, event logo marks, round steps, topic grid, scorecard.
- Admin **Images** page (`/admin/media`): gallery upload/caption/replace/reorder/delete and event/workshop banner + logo management.
- `logo` field for events and workshops; new event fields (topics, rounds, evaluation criteria, faculty guides, student coordinators, end time).
- `migrateSeed`: upgrades an existing local `.data` database from the sample content without touching edited docs.

### Changed
- Sample events/workshops/schedule replaced by the real ones. Student roll numbers and organiser-only answer keys are not published.
- Tests: vitest 30, Playwright 85, smoke 111.

## 0.3.0 — Refined typography, art layer, three themes

### Changed
- Typography: Plus Jakarta Sans (medium/semibold headings, sentence case), Inter (body/UI), IBM Plex Mono (small technical labels).
  Removed oversized, ultra-bold, uppercase and condensed display styles and all oversized inline font sizes.
  "Beyond the ordinary." is now a composed two-line heading with an accent final word and a drawn rule.
- Themes: `light`/`dark` replaced by `porcelain` / `graphite` (default) / `flame`, each with its own palette, radius, panel
  marks (editorial rule / corner brackets / ember corners), buttons, patterns, glow and art treatment.
  Saved v0.2 values migrate (light→porcelain, dark→graphite). Header/menu/admin use a three-swatch radiogroup.
- Hero: orbital technical diagram with isometric core, spec strip, tick-ruler edge.

### Added
- `src/design-system/art.tsx`: OrbitalDiagram, PageArt (10 per-page compositions), EventArt (unique generated graphic per
  event/workshop), AvatarArt, Crosshair. Used when no real image is uploaded.
- Section separators that draw themselves in (circuit, ruler, arc), section index markings, background patterns, registration marks.
- Fonts: `@fontsource-variable/plus-jakarta-sans`, `@fontsource/ibm-plex-mono` (Space Grotesk and JetBrains Mono removed).

### Tests
- Theme E2E test rewritten for three themes + migration; lazy-image test moved to sponsor logos; aborted-prefetch console noise ignored.

## 0.2.0 — Neon futuristic command-centre redesign

### Changed
- Design system rebuilt: neon tokens (cyan/violet/magenta/lime), JetBrains Mono labels, hairline panels with corner brackets,
  restrained glow, dark default with optional Daylight variant
- New hero (SVG wireframe HUD, word reveal, parallax), digital countdown with honest status line, stat panels (real counts),
  interactive timeline, animated nav indicator, page transitions, "signal lost" 404, restyled admin (flat, readable)
- Placeholder banners/avatar/favicon recoloured to the new palette

### Added
- `Modal` (focus-trapped, Framer Motion), speaker/judge profile modals, `BrandMark` placeholder, `StatPanel`, `Timeline`
- Playwright E2E suite (82 tests): pages, nav, theme, events search/filter/detail, forms, timeline/modal, admin access,
  coordinator permissions, approval workflow (submit → revision → resubmit → approve → public), mobile layouts, screenshots
- `REFERENCE_ANALYSIS.md`

### Fixed (found by the new tests)
- Hero `<h1>` words had no spaces between them for assistive tech
- Event/workshop card links had no accessible name
- Admin tables overflowed the page on mobile (absolutely-positioned `.sr-only` not clipped by the scroll wrapper)

## 0.1.0 — Initial build

### Added
- Next.js 14 / TypeScript / Tailwind project with self-hosted Space Grotesk + Inter
- Design system: navy / powder blue / white tokens, light/dark theme, geometric hero, reveal, ticker, mobile menu
- Public site: home (15 sections), about, events + detail, workshops + detail, schedule, sponsors, speakers, editions,
  faqs, contact, announcements, sitemap, robots, 404/error/loading states
- Admin dashboard: overview, 14 content modules + settings, registration links, approvals, activity log,
  coordinators, permissions, messages (with CSV)
- Backend-independent service layer with a JSON-file dev adapter and provider stubs
- Event- and module-scoped permissions, approval workflow, append-only activity log
- Dev auth (shared password, signed cookie), CSRF origin check, rate limits, honeypot, optional Turnstile
- Upload and URL allow-lists, security headers
- Vitest suite (29 tests) and HTTP smoke test (110 checks)
- Documentation set and feature checklist

### Fixed during build
- Soft-404 on unknown event/workshop slugs (moved `loading.tsx` into list route groups)
- Mobile header overflow (Register button hidden < sm, wordmark no-wrap) and admin hamburger visibility
  (CSS specificity of `.btn`/`.icon-btn` vs Tailwind `hidden`)
- Hero height and title size on short desktop viewports
- Type errors in workflow activity input and media route response body
