import { AdminShell, type AdminNavItem } from "@/components/admin/AdminShell";
import { requireActorPage } from "@/auth/guard";
import { canAccessModule, isMainAdmin } from "@/domain/permissions";
import { RESOURCES, type ResourceDef } from "@/domain/resources";
import { getServices } from "@/services";
import type { Enquiry, Submission } from "@/domain/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const GROUP: Record<string, string> = {
  events: "Content", categories: "Content", schedule: "Content", workshops: "Content", announcements: "Content", faqs: "Content",
  speakers: "People", judges: "People", sponsors: "People", team: "People",
  gallery: "Media", editions: "Media", brochure: "Media",
  contacts: "Site", settings: "Site",
};
const ORDER = ["events", "categories", "schedule", "workshops", "announcements", "faqs", "speakers", "judges", "sponsors", "team", "gallery", "editions", "brochure", "contacts", "settings"];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActorPage();
  const { store } = getServices();
  const admin = isMainAdmin(actor);
  const subs = await store.list<Submission>("submissions");
  const pending = subs.filter((s) => s.status === "pending" && (admin || s.submittedBy.id === actor.id)).length;
  const unread = admin ? (await store.list<Enquiry>("enquiries")).filter((e) => !e.read).length : 0;

  const nav: AdminNavItem[] = [{ href: "/admin", label: "Overview", group: "Dashboard" }];
  nav.push({ href: "/admin/approvals", label: admin ? "Approval inbox" : "My submissions", group: "Review", count: admin ? pending : 0 });
  if (admin) nav.push({ href: "/admin/activity", label: "Activity log", group: "Review" });
  for (const key of ORDER) {
    const def: ResourceDef = RESOURCES[key as keyof typeof RESOURCES];
    if (!canAccessModule(actor, def.key)) continue;
    nav.push({ href: `/admin/m/${def.key}`, label: def.label, group: GROUP[key] });
    if (key === "events") nav.push({ href: "/admin/registration-links", label: "Registration links", group: "Content" });
  }
  if (["gallery", "events", "workshops"].some((k) => canAccessModule(actor, k as never))) nav.push({ href: "/admin/media", label: "Images (gallery & logos)", group: "Media" });
  if (admin) {
    nav.push({ href: "/admin/messages", label: "Enquiries & newsletter", group: "Inbox", count: unread });
    nav.push({ href: "/admin/users", label: "Admin users", group: "Access" });
    nav.push({ href: "/admin/permissions", label: "Permissions", group: "Access" });
  }
  // Keep group order stable
  const groupOrder = ["Dashboard", "Review", "Content", "People", "Media", "Site", "Inbox", "Access"];
  nav.sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));

  return (
    <AdminShell nav={nav} user={{ name: actor.name, email: actor.email, role: actor.role }}>
      {children}
    </AdminShell>
  );
}
