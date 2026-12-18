"use client";

import Link from "next/link";

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="section" role="alert">
      <div className="wrap grid gap-6">
        <span className="eyebrow">Something went wrong</span>
        <h1 className="h1">We hit a snag.</h1>
        <p className="lead">The page couldn’t load. Please try again — if it keeps happening, let the organisers know.</p>
        {error.digest ? <p className="help">Reference: {error.digest}</p> : null}
        <div className="flex gap-3 flex-wrap">
          <button className="btn btn-primary" onClick={reset}>Try again</button>
          <Link href="/" className="btn">Home</Link>
        </div>
      </div>
    </section>
  );
}
