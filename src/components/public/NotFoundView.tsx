import Link from "next/link";

export interface NotFoundLink {
  href: string;
  label: string;
}

export function NotFoundView({ events = [] }: { events?: NotFoundLink[] }) {
  return (
    <section className="section" aria-labelledby="nf">
      <div className="wrap grid gap-8 relative">
        <p className="hud">
          <b>STATUS</b> // SIGNAL LOST
        </p>
        <p className="sys-code" aria-hidden="true">
          404
        </p>
        <h1 id="nf" className="h1">
          This page went beyond the ordinary.
        </h1>
        <p className="lead">We couldn’t find what you were looking for. It may have moved, or the link may be wrong.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/events" className="btn">
            Browse events
          </Link>
        </div>
        {events.length ? (
          <nav aria-label="Events" className="nf-events">
            <p className="hud">
              <b>TRY</b> // EVENTS
            </p>
            <ul>
              {events.map((e) => (
                <li key={e.href}>
                  <Link href={e.href}>{e.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
