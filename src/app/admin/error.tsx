"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="p-8 grid gap-4" role="alert">
      <h1 className="adm-title">Something went wrong</h1>
      <p className="muted">The dashboard hit an unexpected error. {error.digest ? `Reference: ${error.digest}` : ""}</p>
      <div className="flex gap-3"><button className="btn btn-primary" onClick={reset}>Try again</button><a className="btn" href="/admin">Dashboard home</a></div>
    </div>
  );
}
