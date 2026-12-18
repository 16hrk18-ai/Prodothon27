"use client";

import { useState } from "react";
import { useToast } from "@/design-system/Toast";

export function NewsletterForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not subscribe. Please try again.");
      setEmail("");
      toast.success("You’re subscribed. We’ll email you updates.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not subscribe.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3" aria-label="Email updates">
      <label htmlFor="nl-email" className="label">
        Get event updates by email
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="nl-email"
          type="email"
          autoComplete="email"
          className="input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "nl-err" : undefined}
          required
        />
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {error ? (
        <p id="nl-err" className="error-text" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
