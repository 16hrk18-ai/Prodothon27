/**
 * Builds Zod validators from resource definitions, so the public site,
 * admin forms and service layer all validate identically.
 */
import { z } from "zod";
import type { FieldDef, ResourceDef } from "./resources";

const SAFE_URL = /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s()\-]{5,24}$/;

function fieldSchema(f: FieldDef): z.ZodTypeAny {
  const max = f.maxLength ?? (f.type === "textarea" ? 8000 : 200);
  let s: z.ZodTypeAny;
  switch (f.type) {
    case "boolean":
      return z.boolean().optional().default(false);
    case "number":
      return z
        .union([z.number(), z.string().trim().length(0).transform(() => undefined), z.string().transform((v) => Number(v))])
        .refine((v) => v === undefined || Number.isFinite(v), "Must be a number")
        .optional();
    case "url":
    case "image":
      s = z.string().trim().max(600).refine((v) => v === "" || SAFE_URL.test(v), "Must be an http(s) URL or a site path");
      break;
    case "email":
      s = z.string().trim().max(200).refine((v) => v === "" || EMAIL.test(v), "Must be a valid email address");
      break;
    case "tel":
      s = z.string().trim().refine((v) => v === "" || PHONE.test(v), "Must be a valid phone number");
      break;
    case "date":
      s = z.string().trim().refine((v) => v === "" || DATE.test(v), "Use YYYY-MM-DD");
      break;
    case "time":
      s = z.string().trim().refine((v) => v === "" || TIME.test(v), "Use HH:MM");
      break;
    case "datetime":
      s = z.string().trim().refine((v) => v === "" || DATETIME.test(v), "Use a valid date and time");
      break;
    case "select":
      s = z
        .string()
        .trim()
        .refine((v) => v === "" || (f.options ?? []).some((o) => o.value === v), "Invalid choice");
      break;
    case "relation":
      s = z.string().trim().max(80);
      break;
    default:
      s = z.string().trim().max(max, `Max ${max} characters`);
  }
  if (f.required) {
    s = (s as z.ZodString).refine((v: string) => v.length > 0, `${f.label} is required`);
    return s;
  }
  return s.optional().default("");
}

export function buildSchema(def: ResourceDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of def.fields) shape[f.name] = fieldSchema(f);
  // Unknown keys are stripped (prevents writing arbitrary/privileged fields).
  return z.object(shape).strip();
}

/** Validate and return cleaned data, or a field → message map. */
export function validateData(
  def: ResourceDef,
  data: unknown
): { ok: true; data: Record<string, unknown> } | { ok: false; errors: Record<string, string> } {
  const res = buildSchema(def).safeParse(data ?? {});
  if (res.success) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(res.data)) {
      if (v !== undefined) out[k] = v;
    }
    return { ok: true, data: out };
  }
  const errors: Record<string, string> = {};
  for (const issue of res.error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().regex(EMAIL, "Enter a valid email address").max(200),
  subject: z.string().trim().min(2, "Please add a subject").max(160),
  message: z.string().trim().min(10, "Message is too short").max(4000),
  website: z.string().max(0).optional().default(""), // honeypot
  token: z.string().max(4000).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().regex(EMAIL, "Enter a valid email address").max(200),
  website: z.string().max(0).optional().default(""), // honeypot
  token: z.string().max(4000).optional(),
});
