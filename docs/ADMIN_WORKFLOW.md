# Admin Workflow

## Principle

**Only the Main Admin approves and publishes.** Coordinator changes never reach the public site automatically.

## Main Admin

Saving an item publishes or drafts it immediately (the status field decides), and the action is written to the
activity log. Deleting is direct too, except a category that is still referenced (blocked with a clear message).

## Coordinator → approval

```
Coordinator edits ─► Submission(pending) ─► Main Admin reviews
                                              ├─ Approve (optionally with admin edits) ─► change applied, logged
                                              ├─ Reject  (reason required)             ─► closed, author sees reason
                                              └─ Request revision (reason required)    ─► author edits ─► Resubmit ─► pending
```

- A submission stores `previous` and `proposed`; the approval screen shows a field-by-field diff.
- `baseUpdatedAt` records the live item's version at proposal time. If the item changed since, the reviewer sees a
  conflict note before approving.
- Only the **original author** can resubmit, and only after a revision was requested.
- Coordinators see their own submissions and statuses (including reasons). The inbox, approve/reject and
  request-revision actions are Main-Admin-only (403 otherwise).
- Slugs are made unique on apply. Invalid data is rejected at proposal time and again at apply time.

## Announcements

Same flow: a coordinator with the Announcements grant drafts one; it stays hidden until approved. The Main Admin can
edit before approving. Start/expiry dates control visibility once published.

## Activity log (Main Admin)

Append-only record of: logins, creates/updates/deletes, submissions, approvals, rejections, revision requests,
user creation/changes/revocation. Each entry has actor, time, resource, item label, before/after and a note.
Filter by action/user/resource and search text. Coordinators cannot see it.

## Day-to-day tasks

| Task | Where |
|---|---|
| Update an event's Google registration link | *Registration links* (focused list of all event URLs) or Events → edit |
| Add/remove a coordinator | Coordinators |
| Limit a coordinator to certain events/modules | Permissions (grant editor) |
| Revoke access | Coordinators → deactivate/delete (effective next request) |
| Read enquiries / export CSV | Messages |
| Change tagline, dates text, countdown, socials, SEO | Website settings (Main Admin only) |
| Mark real vs placeholder content | "Placeholder / sample content" checkbox on each item |

## Placeholders

Everything seeded is flagged `isPlaceholder`. Replace content, untick the flag. The countdown target is a seeded
placeholder (`countdownIsPlaceholder`) until the real date is set in Website settings.
