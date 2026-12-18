"use client";

import { useRef, useState } from "react";
import type { FieldDef } from "@/domain/resources";
import { api, ApiError } from "@/lib/adminClient";
import { useToast } from "@/design-system/Toast";

export interface RelationOption {
  id: string;
  label: string;
}

export interface FieldInputProps {
  field: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  error?: string;
  idPrefix?: string;
  relations?: Record<string, RelationOption[]>;
  /** Restrict an event relation to these ids (event-scoped coordinators). */
  allowedEventIds?: "all" | string[];
  disabled?: boolean;
}

export function FieldInput({ field, value, onChange, error, idPrefix = "f", relations = {}, allowedEventIds = "all", disabled }: FieldInputProps) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const id = `${idPrefix}-${field.name}`;
  const str = typeof value === "string" ? value : value == null ? "" : String(value);
  const described = [error ? `${id}-err` : "", field.help ? `${id}-help` : ""].filter(Boolean).join(" ") || undefined;

  const common = { id, disabled, "aria-invalid": !!error, "aria-describedby": described } as const;

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = <textarea {...common} className="textarea" rows={field.name === "fullDescription" || field.name === "rules" || field.name === "aboutText" ? 8 : 4} value={str} onChange={(e) => onChange(e.target.value)} maxLength={field.maxLength} />;
      break;
    case "boolean":
      control = (
        <label className="check">
          <input id={id} type="checkbox" checked={value === true} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-describedby={described} />
          <span>{field.label}</span>
        </label>
      );
      break;
    case "select":
      control = (
        <select {...common} className="select" value={str} onChange={(e) => onChange(e.target.value)}>
          {!field.required ? <option value="">—</option> : <option value="">Select…</option>}
          {(field.options ?? []).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
      break;
    case "relation": {
      let opts = relations[field.relation ?? ""] ?? [];
      if (field.relation === "events" && allowedEventIds !== "all") opts = opts.filter((o) => allowedEventIds.includes(o.id));
      const scoped = field.relation === "events" && allowedEventIds !== "all";
      control = (
        <select {...common} className="select" value={str} onChange={(e) => onChange(e.target.value)} required={scoped}>
          {!scoped ? <option value="">— none —</option> : <option value="">Select event…</option>}
          {opts.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      );
      break;
    }
    case "image": {
      const upload = async (file: File) => {
        setUploading(true);
        try {
          const fd = new FormData();
          fd.append("file", file);
          const res = await fetch("/api/admin/upload", { method: "POST", body: fd, credentials: "same-origin" });
          const json = await res.json();
          if (!res.ok) throw new ApiError(json.error ?? "Upload failed.", res.status);
          onChange(json.url);
          toast.success("File uploaded.");
        } catch (e) {
          toast.error(e instanceof Error ? e.message : "Upload failed.");
        } finally {
          setUploading(false);
          if (fileRef.current) fileRef.current.value = "";
        }
      };
      const isPdf = /\.pdf($|\?)/i.test(str);
      control = (
        <div className="grid gap-2">
          <input {...common} className="input" type="text" inputMode="url" placeholder="https://… or /path or upload below" value={str} onChange={(e) => onChange(e.target.value)} />
          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf" className="sr-only" id={`${id}-file`} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} disabled={disabled} />
            <label htmlFor={`${id}-file`} className="btn btn-sm" role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}>
              {uploading ? "Uploading…" : "Upload file"}
            </label>
            {str && !isPdf ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={str} alt="Preview" style={{ height: 48, width: "auto", maxWidth: 120, objectFit: "cover", border: "1px solid var(--line)" }} />
            ) : null}
            {str ? <button type="button" className="chip" onClick={() => onChange("")}>Clear</button> : null}
          </div>
        </div>
      );
      break;
    }
    default: {
      const type = field.type === "datetime" ? "datetime-local" : field.type === "url" ? "url" : field.type;
      control = (
        <input
          {...common}
          className="input"
          type={type === "url" ? "text" : type}
          inputMode={field.type === "url" ? "url" : undefined}
          placeholder={field.placeholder}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          maxLength={field.maxLength}
        />
      );
    }
  }

  return (
    <div className="field">
      {field.type !== "boolean" ? (
        <label className="label" htmlFor={id}>
          {field.label}
          {field.required ? <span aria-hidden="true"> *</span> : null}
          {field.required ? <span className="sr-only"> (required)</span> : null}
        </label>
      ) : null}
      {control}
      {field.help ? <p id={`${id}-help`} className="help">{field.help}</p> : null}
      {error ? <p id={`${id}-err`} className="error-text" role="alert">{error}</p> : null}
    </div>
  );
}
