# Reference Analysis

Reference: `https://ignitrron-26-home.freelancerskpriet.workers.dev/` (a "neon command-centre" tech-fest site).

> **v0.3.0 note:** the neon-cyan treatment described below was superseded by a three-theme system with refined
> typography (see docs/DESIGN_SYSTEM.md). The reference remains the inspiration for atmosphere and structure. As before,
> only the reference's page text was verified; its visuals could not be opened here.

## How this was done — and its limits

| Method | Result |
|---|---|
| Fetched the page's text/markup (WebFetch) | **Worked.** Gives structure, copy tone, section order, content types |
| Opened it in a real browser (Playwright, desktop + 390 px) for screenshots and computed styles | **Failed.** The sandbox's network policy blocks that host (`403` from the egress proxy). I did not try to route around it |

So everything under **Verified** comes from the page text. Everything under **Design decisions** is *my own* design,
informed by the brief's description ("neon futuristic command-centre") and by the verified structure.
**I have not seen the reference's colours, fonts, spacing, animation or responsive behaviour and do not claim to have reproduced them.**
If you can allow that host (or send screenshots/screen recording), I'll compare and adjust.

## Verified from the page text

- **Navigation:** a top bar with the site name and anchor links (Home, About, Metrics, Schedule, Actions, Categories,
  Registration, Accommodation, FAQs, Contact), a "More" control repeating a subset (an overflow menu), and a separate
  Login link. Single-page, section-anchored.
- **Hero / loading:** a boot-style state ("INITIALIZING_" with a percentage), then a countdown block headed
  "TIME REMAINING UNTIL … IGNITION" showing `00 : 00 : 00 : 00` and a status line
  (`STATUS: ONLINE & ARMED // … // LOCAL TIME: --:--:--`). Voice = terminal / mission-control.
- **Section order:** About (with a prize-pool stat and a "metrics" block) → Timeline (Day 1 / Day 2 / modules) →
  Quick actions → Event categories → Registration (two pass cards) → Accommodation → FAQs → Contact & help desk → Footer.
- **Eyebrow labels** above every section heading in a technical voice (e.g. "System Background & Heritage" above "About").
- **Cards:** pass cards with price, bullet benefits and a "best value" badge; accommodation card with fee + rules.
- **Countdown:** four two-digit groups separated by colons (unit labels not present in the text).
- **CTAs:** external ticketing link and a Google Form link; the rest are in-page anchors.

## Not determinable (no browser access)

Colours, fonts, type scale, background treatments (grid / video / canvas), card styling, hover and scroll animation,
the loader's behaviour, countdown update logic, breakpoints, iconography.

## What I took from it (ideas, not assets)

| Pattern observed | How Prodothon adapts it (original) |
|---|---|
| Mission-control voice and mono "system" labels | JetBrains Mono labels (`// 03 · SCHEDULE`), status chips, readouts built from **real** site data |
| Eyebrow above each heading | `SectionHead` with index code + mono label |
| Countdown with a status line | Digital segmented countdown + status line that only says what is true (placeholder date is labelled as such) |
| Metrics block | Stat panels showing live counts of published events, workshops, categories — never invented numbers |
| Section-anchored timeline | Interactive timeline (day tabs → nodes → detail panel) driven by the schedule data |
| Overflow "More" menu | Kept (already present) with an animated active indicator |
| Boot/initialising state | A brief, skippable hero boot sequence; **no fake progress bar** |

## What is deliberately different

- Original name, mark, copy, imagery and layout; no text, logo or image from the reference is used.
- Palette per the brief (`#070A12` base, cyan dominant, violet secondary, magenta/lime sparingly).
- Multi-page Next.js app with a real admin, rather than a single scrolling page.
- Registration stays an external Google Docs/Forms link per event — no passes, prices or accommodation invented.
- Glow is restrained (one soft halo on primary actions and focus; none on body text).

## Design decisions made without a reference (assumptions)

1. Dark is the default theme regardless of OS setting; a restrained "Daylight" variant remains available via the toggle
   so the earlier light/dark requirement is not dropped.
2. Hero art = layered geometric wireframe (rings, hexagon, triangle, crosshair) with slow rotation and pointer/scroll
   parallax; static under `prefers-reduced-motion`.
3. Hero boot sequence ≈ 1.6 s, plays once per session, never blocks scrolling or links.
4. Cards use hairline cyan borders with corner brackets; hover raises the border to full cyan with a soft halo.
5. Admin uses the same tokens but flat panels, no glow, higher contrast text.
