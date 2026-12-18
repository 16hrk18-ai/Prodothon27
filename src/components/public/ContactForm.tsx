"use client";

import { useState } from "react";
import { useToast } from "@/design-system/Toast";

type Errors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const toast = useToast();
  const [v, setV] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  function validate(): Errors {
    const er: Errors = {};
    if (v.name.trim().length < 2) er.name = "Please enter your name.";
    if (!EMAIL.test(v.email.trim())) er.email = "Enter a valid email address.";
    if (v.subject.trim().length < 2) er.subject = "Please add a subject.";
    if (v.message.trim().length < 10) er.message = "Your message is a bit short (at least 10 characters).";
    return er;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`c-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/public/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.fieldErrors) setErrors(json.fieldErrors);
        throw new Error(json.error ?? "Could not send your message.");
      }
      setDone(true);
      toast.success("Message sent. We’ll reply by email.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="panel-solid p-8 grid gap-3" role="status">
        <p className="h3">Thank you — your message is in.</p>
        <p className="muted">The organising team will reply to the email address you provided.</p>
        <button className="btn btn-sm w-fit" onClick={() => { setDone(false); setV({ name: "", email: "", subject: "", message: "", website: "" }); }}>
          Send another message
        </button>
      </div>
    );
  }

  const field = (id: keyof Errors, label: string, el: React.ReactNode) => (
    <div className="field">
      <label className="label" htmlFor={`c-${id}`}>{label}</label>
      {el}
      {errors[id] ? <p id={`c-${id}-err`} className="error-text" role="alert">{errors[id]}</p> : null}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5" aria-label="Contact enquiry">
      {field("name", "Your name", <input id="c-name" className="input" autoComplete="name" value={v.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-err" : undefined} required />)}
      {field("email", "Email", <input id="c-email" type="email" className="input" autoComplete="email" value={v.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-err" : undefined} required />)}
      {field("subject", "Subject", <input id="c-subject" className="input" value={v.subject} onChange={set("subject")} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "c-subject-err" : undefined} required />)}
      {field("message", "Message", <textarea id="c-message" className="textarea" rows={6} value={v.message} onChange={set("message")} aria-invalid={!!errors.message} aria-describedby={errors.message ? "c-message-err" : undefined} required />)}
      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div className="hp" aria-hidden="true">
        <label>
          Leave this field empty
          <input tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} />
        </label>
      </div>
      <button className="btn btn-primary w-fit" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
