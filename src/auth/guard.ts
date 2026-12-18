import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getServices } from "@/services";
import { SESSION_COOKIE, verifySessionToken } from "./session";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  type Actor,
  type UserRecord,
} from "@/domain/types";

export class UnauthorizedError extends Error {
  constructor(message = "Please sign in.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

function toActor(u: UserRecord): Actor {
  return { id: u.id, email: u.email, name: u.name, role: u.role, active: u.active, grants: u.grants ?? [] };
}

/** Resolve the signed-in user from the cookie. Re-reads the store every time (instant revocation). */
export async function getCurrentActor(): Promise<Actor | null> {
  const uid = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  const user = await getServices().store.get<UserRecord>("users", uid);
  if (!user || !user.active) return null;
  return toActor(user);
}

/** For server components under /admin. */
export async function requireActorPage(): Promise<Actor> {
  const actor = await getCurrentActor();
  if (!actor) redirect("/admin/login");
  return actor;
}

/** For route handlers. */
export async function requireActorApi(): Promise<Actor> {
  const actor = await getCurrentActor();
  if (!actor) throw new UnauthorizedError();
  return actor;
}

/** Basic CSRF defence for cookie-authenticated mutations: Origin must match Host when present. */
export function assertSameOrigin(req: Request) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD") return;
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new ForbiddenError("Cross-origin request blocked.");
  } catch (e) {
    if (e instanceof ForbiddenError) throw e;
    throw new ForbiddenError("Invalid origin.");
  }
}

export function errorResponse(e: unknown): NextResponse {
  if (e instanceof UnauthorizedError) return NextResponse.json({ error: e.message }, { status: 401 });
  if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
  if (e instanceof NotFoundError) return NextResponse.json({ error: e.message }, { status: 404 });
  if (e instanceof ConflictError) return NextResponse.json({ error: e.message }, { status: 409 });
  if (e instanceof ValidationError) return NextResponse.json({ error: e.message, fieldErrors: e.fieldErrors }, { status: 422 });
  console.error("[api] unexpected error", e);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

/** Wrap an authenticated JSON route handler. */
export function authed<Ctx = unknown>(
  fn: (req: Request, actor: Actor, ctx: Ctx) => Promise<Response | object>
) {
  return async (req: Request, ctx: Ctx) => {
    try {
      assertSameOrigin(req);
      const actor = await requireActorApi();
      const out = await fn(req, actor, ctx);
      return out instanceof Response ? out : NextResponse.json(out);
    } catch (e) {
      return errorResponse(e);
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    throw new ValidationError("Invalid request body.");
  }
}
