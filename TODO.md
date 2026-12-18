# TODO

## Blocked on decisions / assets (owner input needed)
- [ ] Choose backend provider (Supabase / Firebase / Appwrite) — see `DEVELOPMENT_HANDOFF.md` §4
- [ ] Production auth (individual accounts, MFA for Main Admin, college domain/SSO once confirmed)
- [ ] Hosting platform, final domain (psgtech.ac.in subdomain TBC), DNS access owner
- [ ] Official logos (PSG Tech, Prodothon, sponsors) → `public/brand/`
- [ ] Official content: event details, dates, rules, speakers, judges, sponsors, FAQs, contacts, brochure
- [ ] Real Google Docs/Forms registration URL for each event
- [ ] Real countdown target date (untick placeholder flag)
- [ ] Analytics provider choice (nothing is collected today)

## Engineering
- [ ] Implement chosen provider adapter (`DataStore`, `StorageService`, `AuthService`) + RLS/Security Rules mirroring grants
- [ ] Shared rate limiting (Redis/Upstash/edge) for multi-instance hosting
- [ ] Provider storage/CDN for uploads; responsive `srcset` images
- [ ] ISR + on-publish revalidation
- [ ] Run the E2E suite in CI (GitHub Actions) on every PR
- [ ] Compare against the real reference site visually once the host is reachable; adjust `REFERENCE_ANALYSIS.md`
- [ ] Formal WCAG 2.1 AA audit + screen-reader pass
- [ ] ESLint config and CI (typecheck, test, build, smoke)
- [ ] Tune the three theme palettes against owner feedback (they were interpreted from their names) and review real contrast with a WCAG tool
- [ ] Optional: sound toggle (off by default), email notifications for new submissions/enquiries
- [ ] Optional: per-event iCal download, search
- [ ] Remove seeded `@example.invalid` users and all `DEV_*` env vars before launch
