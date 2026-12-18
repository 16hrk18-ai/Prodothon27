# API Documentation

All routes are Next.js route handlers under `src/app/api`. JSON in, JSON out. Errors: `{ "error": "message" }` with
status 400 (validation; may include `fields`), 401 (no/invalid session), 403 (forbidden or cross-origin), 404, 409
(conflict, e.g. category in use), 429 (rate limited).

Admin routes require the `prodothon_admin` cookie; all mutating methods also require same-origin requests.
Permission checks are made per request against the freshly loaded user.

## Public

| Method & path | Body | Notes |
|---|---|---|
| `POST /api/public/contact` | `name, email, subject, message, website (honeypot), turnstileToken?` | Validates, rate-limits 5/10min/IP, stores an enquiry. Honeypot hits return success silently |
| `POST /api/public/newsletter` | `email, website, turnstileToken?` | Idempotent per email |
| `GET /api/media/[name]` | — | Serves dev-adapter uploads. Strict name regex, `nosniff`, sandbox CSP. Replace with provider CDN in production |

## Admin auth

| Method & path | Notes |
|---|---|
| `POST /api/admin/login` | `{ email, password }` → sets cookie. 10/10min/IP. Generic failure message (no account enumeration) |
| `POST /api/admin/logout` | Clears cookie |

## Content (resource key = one of `categories events workshops schedule speakers judges sponsors announcements gallery editions faqs contacts team brochure settings`)

| Method & path | Who | Behaviour |
|---|---|---|
| `GET /api/admin/resources/[key]` | users with module access | Items visible to the user (event-scoped for coordinators) |
| `POST /api/admin/resources/[key]` | Main Admin → applied; Coordinator → creates pending submission | Body = item data. Returns `{ item }` or `{ submission }` |
| `PATCH /api/admin/resources/[key]/[id]` | same | Partial/complete update; checks previous **and** proposed event scope |
| `DELETE /api/admin/resources/[key]/[id]` | same | Direct for admin, submission for coordinators |

## Approvals

| Method & path | Who | Behaviour |
|---|---|---|
| `GET /api/admin/submissions?status=` | admin: all; coordinator: own | List |
| `GET /api/admin/submissions/[id]` | admin or author | Detail with history |
| `POST /api/admin/submissions/[id]` | Main Admin | `{ decision: "approve"\|"reject"\|"revision", reason?, edits?, status?: "draft" }`. `reason` required for reject/revision; `edits` = admin changes applied on approval; `status:"draft"` approves without publishing |
| `PUT /api/admin/submissions/[id]` | author only | `{ data }` — resubmit with updated proposal, only from `revision_requested` |

## Users & permissions (Main Admin)

| Method & path | Behaviour |
|---|---|
| `GET /api/admin/users` | List |
| `POST /api/admin/users` | `{ email, name, grants[] }` — role forced to `coordinator` |
| `PATCH /api/admin/users/[id]` | Update name/active/grants (sanitised); not allowed on the Main Admin record |
| `DELETE /api/admin/users/[id]` | Remove coordinator. The Main Admin record cannot be modified or deleted via the API |

## Other admin

| Method & path | Behaviour |
|---|---|
| `GET /api/admin/activity?action=&user=&resource=&q=` | Main Admin only |
| `GET /api/admin/messages` (lists enquiries + subscribers) · `?format=csv&kind=…` | Main Admin only; CSV export |
| `PATCH/DELETE /api/admin/messages/[kind]/[id]` | Mark read / delete |
| `POST /api/admin/upload` | multipart `file`; png/jpg/webp/gif/svg/pdf, ≤ 5 MB, random filename → `{ url }` |

> The exact request/response shapes are defined next to each handler and in `src/domain/schema.ts`;
> `scripts/smoke.mjs` is executable documentation of every call above.
