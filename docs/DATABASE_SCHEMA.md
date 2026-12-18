# Database Schema

Provider-neutral document model. Every record is a `Doc`: `{ id, createdAt, updatedAt, ...fields }`. The dev adapter
stores collections as JSON arrays in `.data/db.json`. For SQL providers use one table per collection (columns = fields,
`id` text PK); for Firestore/Appwrite use one collection per name.

Content items additionally carry `status` (`"draft" | "published"`), `isPlaceholder` (bool) and, where listed,
`order` (number). Public pages read **published** items only.

## Relationships

```
categories 1───* events 1───* workshops
                    │ 1───* schedule   (also → categories, optional)
                    │ 1───* speakers
                    └ 1───* judges
editions 1───* gallery
users 1───* submissions *───1 (any content item)
users 1───* activity            enquiries · subscribers (standalone)
settings (singleton, id = "site")
sponsors · announcements · faqs · contacts · team · brochure (standalone)
```

`eventId` on workshops/schedule/speakers/judges is optional (empty = site-wide). Coordinator event scoping uses it.

## Content collections

(`*` = required)

| Collection | Fields |
|---|---|
| `categories` | name*, description, order |
| `events` | name*, categoryId→categories, banner (image), shortDescription*, fullDescription, rules, teamSize, eligibility, date, time, venue, coordinatorName, coordinatorEmail, coordinatorPhone, **registrationUrl** (external Google Docs/Forms), featured, order, slug (unique, generated) |
| `workshops` | title*, eventId→events, banner, shortDescription*, fullDescription, instructor, date, time, venue, registrationUrl, order, slug |
| `schedule` | title*, eventId→events, date*, startTime*, endTime, venue, type (select), categoryId→categories, description |
| `speakers` | name*, photo, designation, organisation, bio, eventId→events, order |
| `judges` | name*, photo, designation, organisation, bio, eventId→events, order |
| `sponsors` | name*, logo, tier* (select), website, description, order |
| `announcements` | title*, description*, category, priority, startDate, expiryDate, link |
| `gallery` | image*, caption*, editionId→editions, order |
| `editions` | year*, title*, summary, highlights, cover, link, order |
| `faqs` | question*, answer*, category, order |
| `contacts` | name*, role, email, phone, link, order |
| `team` | name*, role, photo, bio, order |
| `brochure` | title*, fileUrl*, description, order |
| `settings` (id `site`) | tagline*, heroSubline, countdownTarget, countdownIsPlaceholder, eventDatesText, venueText, registrationOpen, aboutText, vision, mission, institutionName, institutionText, ctaTitle, ctaText, contactEmail, contactPhone, address, mapUrl, instagram, linkedin, youtube, twitter, facebook, seoDescription, ogImage |

Field types: `text, textarea, number, boolean, date, time, datetime, url, email, tel, image, select, relation`.
URL fields accept only `http(s)://…` or a site-relative path (`/…`); everything else, including `javascript:`, is rejected.
`settings` is **admin-only** and never grantable.

## System collections

| Collection | Fields |
|---|---|
| `users` | id, email (unique, lower-case), name, role (`main_admin`\|`coordinator`), active, grants[], createdAt, lastLoginAt? |
| `submissions` | id, resource, action (`create`\|`update`\|`delete`), itemId (null for create until approved), title, eventId, previous, proposed, baseUpdatedAt, status (`pending`\|`approved`\|`rejected`\|`revision_requested`), submittedBy `{id,email,name}`, submittedAt, reviewedBy?, reviewedAt?, reviewNote?, history[] (`{at, by, event, note?}`; event = submitted\|resubmitted\|approved\|rejected\|revision_requested) |
| `activity` | id, at, userId, userEmail, userName, action (`create`, `update`, `delete`, `submit`, `approve`, `reject`, `request_revision`, `login`, `user.create`, …), resource?, itemId?, itemLabel?, previous?, next?, status?, note? — **append-only** |
| `enquiries` | id, name, email, subject, message, createdAt, read (bool) |
| `subscribers` | id, email (unique), createdAt |

`Grant = { module: ResourceKey, scope: "all" | "events", eventIds: string[] }` (stored inside `users.grants`).

## Seed data

`src/domain/seed.ts` creates, all flagged `isPlaceholder`: the real events (`evt_meishu`, `evt_paper`, `evt_cad`, `evt_crack`, `evt_stick`; legacy `evt_sample_*` are migrated away by `migrateSeed`), categories, sample
schedule/workshop/speakers/judges/sponsors/FAQs/contacts/team/editions, 2 announcements, a brochure placeholder, site
settings, and the 3 dev users. Nothing official is invented — dates, speakers, prizes and numbers are placeholders.

## Indexing / constraints to enforce in a real database

- unique: `users.email`, `subscribers.email`, `events.slug`, `workshops.slug`
- index: `submissions(status, createdAt)`, `activity(at desc)`, `schedule(date, startTime)`, items by `status`
- FK-like checks: category in use cannot be deleted; `eventId` must reference an existing event
- Row-level security (Supabase) / Security Rules (Firebase) / document permissions (Appwrite) must mirror
  `src/domain/permissions.ts` — the app-layer check alone is not enough if clients can reach the database directly.
