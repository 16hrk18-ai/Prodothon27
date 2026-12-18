"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/adminClient";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", { method: "POST", body: { email, password } });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="field">
        <label className="label" htmlFor="li-email">Email</label>
        <input id="li-email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required aria-invalid={!!error} />
      </div>
      <div className="field">
        <label className="label" htmlFor="li-pass">Password</label>
        <input id="li-pass" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required aria-invalid={!!error} aria-describedby={error ? "li-err" : undefined} />
      </div>
      {error ? <p id="li-err" className="error-text" role="alert">{error}</p> : null}
      <button className="btn btn-primary" disabled={busy || !email || !password} type="submit">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
