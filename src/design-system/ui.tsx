import Link from "next/link";
import { PageArt, type PageArtVariant } from "./art";

export function SampleBadge({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="badge-sample" title="Placeholder content — to be replaced with official information">
      Sample
    </span>
  );
}

export function SectionHead({
  eyebrow,
  title,
  action,
  children,
  index,
}: {
  eyebrow: string;
  title: React.ReactNode;
  action?: { href: string; label: string };
  children?: React.ReactNode;
  /** Decorative section number, e.g. 1 → "01" */
  index?: number;
}) {
  return (
    <div className="sec-head">
      <div className="grid gap-4">
        {index ? (
          <div className="sec-index" aria-hidden="true">
            <span className="n">{String(index).padStart(2, "0")}</span>
            <span className="bar" />
          </div>
        ) : null}
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="h2">{title}</h2>
        {children ? <p className="lead">{children}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="link-arrow self-start md:self-auto whitespace-nowrap">
          {action.label} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}

/** Metric panel. Only ever pass real, derived values — never invented statistics. */
export function StatPanel({ value, label, note }: { value: number | string; label: string; note?: string }) {
  return (
    <div className="panel stat">
      <p className="hud">
        <b>{label}</b>
      </p>
      <p className="num">{typeof value === "number" ? String(value).padStart(2, "0") : value}</p>
      {note ? <p className="hud">{note}</p> : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
  art = "orbit",
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  art?: PageArtVariant;
}) {
  return (
    <header className="page-hero section-tight pt-14 md:pt-24">
      <PageArt variant={art} />
      <div className="wrap grid gap-5 relative">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="h1 max-w-[22ch]">{title}</h1>
        {children ? <p className="lead">{children}</p> : null}
      </div>
    </header>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="panel p-8 md:p-12 grid gap-3 justify-items-start" role="status">
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="var(--accent)" strokeWidth="1.6">
        <polygon points="24,3 43,14 43,34 24,45 5,34 5,14" />
        <circle cx="24" cy="24" r="4" />
      </svg>
      <p className="h3">{title}</p>
      {children ? <p className="muted max-w-prose">{children}</p> : null}
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Safe external link (opens a new tab). Only http(s) URLs are ever rendered as links. */
export function isHttpUrl(u: string | undefined): u is string {
  return !!u && /^https?:\/\//i.test(u);
}
