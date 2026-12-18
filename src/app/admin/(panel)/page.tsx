import Link from "next/link";
import { requireActorPage } from "@/auth/guard";
import { getServices } from "@/services";
import { isMainAdmin, canAccessModule } from "@/domain/permissions";
import { RESOURCES, GRANTABLE_KEYS } from "@/domain/resources";
import { isAnnouncementActive, type AnnouncementItem, type ScheduleItem } from "@/domain/content";
import type { ActivityEntry, ContentItem, Submission } from "@/domain/types";
import { env } from "@/config/env";
import { fmtDateTime } from "@/lib/adminClient";
import { formatDate, formatTime } from "@/lib/format";

export const dynamic = "force-dynamic";

function Kpi({ href, value, label }: { href: string; value: number; label: string }) {
  return (
    <Link href={href} className="kpi">
      <span className="num">{value}</span>
      <small>{label}</small>
    </Link>
  );
}

export default async function OverviewPage() {
  const actor = await requireActorPage();
  const { store } = getServices();
  const today = new Date().toISOString().slice(0, 10);

  if (!isMainAdmin(actor)) {
    const mine = (await store.list<Submission>("submissions")).filter((s) => s.submittedBy.id === actor.id);
    const modules = GRANTABLE_KEYS.filter((k) => canAccessModule(actor, k));
    return (
      <div className="grid gap-8">
        <div className="adm-top">
          <div className="grid gap-2">
            <h1 className="adm-title">Welcome, {actor.name.split(" ")[0]}</h1>
            <p className="muted">You are a coordinator. Your changes are reviewed by the Main Administrator before they go live.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi href="/admin/approvals" value={mine.filter((s) => s.status === "pending").length} label="Awaiting review" />
          <Kpi href="/admin/approvals" value={mine.filter((s) => s.status === "revision_requested").length} label="Revision requested" />
          <Kpi href="/admin/approvals" value={mine.filter((s) => s.status === "approved").length} label="Approved & published" />
        </div>
        <section aria-labelledby="mods" className="grid gap-3">
          <h2 id="mods" className="eyebrow">Your responsibilities</h2>
          {modules.length === 0 ? (
            <p className="panel p-5">No modules have been assigned to you yet. Ask the Main Administrator for access.</p>
          ) : (
            <ul className="flex flex-wrap gap-3">
              {modules.map((k) => (
                <li key={k}><Link className="btn" href={`/admin/m/${k}`}>{RESOURCES[k].label}</Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  const [events, announcements, schedule, submissions, activity] = await Promise.all([
    store.list<ContentItem>("events"),
    store.list<AnnouncementItem>("announcements"),
    store.list<ScheduleItem>("schedule"),
    store.list<Submission>("submissions"),
    store.list<ActivityEntry>("activity"),
  ]);
  const pending = submissions.filter((s) => s.status === "pending");
  const upcoming = schedule
    .filter((s) => s.status === "published" && s.date >= today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    .slice(0, 5);
  const recent = [...activity].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  return (
    <div className="grid gap-10">
      <div className="adm-top">
        <div className="grid gap-2">
          <h1 className="adm-title">Overview</h1>
          <p className="muted">Website status at a glance.</p>
        </div>
        <Link className="btn" href="/" target="_blank" rel="noopener noreferrer">View website ↗</Link>
      </div>

      <section aria-label="Key numbers" className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Kpi href="/admin/m/events" value={events.filter((e) => e.status === "published").length} label="Published events" />
        <Kpi href="/admin/m/events" value={events.filter((e) => e.status === "draft").length} label="Draft events" />
        <Kpi href="/admin/approvals" value={pending.length} label="Pending approvals" />
        <Kpi href="/admin/m/announcements" value={announcements.filter((a) => isAnnouncementActive(a, today)).length} label="Published announcements" />
        <Kpi href="/admin/approvals" value={pending.filter((s) => s.resource === "announcements").length} label="Pending announcements" />
        <Kpi href="/admin/m/schedule" value={schedule.filter((s) => s.status === "published" && s.date >= today).length} label="Upcoming schedule items" />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="up" className="grid gap-3 content-start">
          <h2 id="up" className="eyebrow">Upcoming schedule</h2>
          {upcoming.length === 0 ? (
            <p className="panel p-5 muted">No upcoming schedule items.</p>
          ) : (
            <ul className="panel">
              {upcoming.map((s) => (
                <li key={s.id} className="p-4 border-b flex justify-between gap-3" style={{ borderColor: "var(--line)" }}>
                  <span><strong>{s.title}</strong><br /><span className="help">{s.venue}</span></span>
                  <span className="text-right text-sm">{formatDate(s.date, { day: "numeric", month: "short", year: "numeric" })}<br />{formatTime(s.startTime)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="rec" className="grid gap-3 content-start">
          <div className="flex justify-between items-end"><h2 id="rec" className="eyebrow">Recent activity</h2><Link className="link-arrow" href="/admin/activity">Full log →</Link></div>
          {recent.length === 0 ? (
            <p className="panel p-5 muted">No activity yet.</p>
          ) : (
            <ul className="panel">
              {recent.map((a) => (
                <li key={a.id} className="p-4 border-b text-sm" style={{ borderColor: "var(--line)" }}>
                  <span className="tag mr-2">{a.action}</span>
                  <strong>{a.itemLabel ?? a.resource}</strong>
                  <br /><span className="help">{a.userEmail} · {fmtDateTime(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="an" className="grid gap-3">
        <h2 id="an" className="eyebrow">Website engagement</h2>
        <div className="panel p-6 grid gap-2" role="status">
          <p className="h3">{env.analyticsConfigured ? "Analytics provider configured — adapter not implemented yet" : "No analytics source connected"}</p>
          <p className="muted max-w-2xl">
            Visitor numbers will appear here once a real analytics source is connected (see docs/DEVELOPMENT_HANDOFF.md). No figures are shown until then — this dashboard never displays made-up statistics.
          </p>
        </div>
      </section>
    </div>
  );
}
