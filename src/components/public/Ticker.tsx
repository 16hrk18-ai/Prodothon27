import Link from "next/link";
import type { AnnouncementItem } from "@/domain/content";

/** Announcement ticker. Pure CSS animation; pauses on hover/focus; static + scrollable under reduced motion. */
export function Ticker({ items }: { items: AnnouncementItem[] }) {
  if (items.length === 0) return null;
  const row = (dup: boolean) =>
    items.map((a) => {
      const inner = (
        <>
          <span className="dot" aria-hidden="true" />
          <strong>{a.title}</strong>
        </>
      );
      return (
        <Link key={`${dup ? "d" : "o"}-${a.id}`} href="/announcements" {...(dup ? { "aria-hidden": true, tabIndex: -1, "data-dup": "" } : {})}>
          {inner}
        </Link>
      );
    });
  return (
    <aside className="ticker" aria-label="Latest announcements">
      <Link href="/announcements" className="ticker-label">
        News
      </Link>
      <div className="ticker-viewport">
        <div className="ticker-track" style={{ animationDuration: `${Math.max(24, items.length * 14)}s` }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </aside>
  );
}
