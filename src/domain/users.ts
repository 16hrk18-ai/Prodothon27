/**
 * Admin user management (Main Administrator only).
 * Authorising an email = creating an active user record. Revoking = deactivating
 * or deleting it; sessions are re-validated against the store on every request,
 * so revocation takes effect immediately.
 */
import { sanitizeGrants, isMainAdmin } from "./permissions";
import { logActivity } from "./workflow";
import { newId, nowIso } from "./util";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError, type Actor, type UserRecord } from "./types";
import type { DataStore } from "@/services/store";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireAdmin(actor: Actor) {
  if (!isMainAdmin(actor)) throw new ForbiddenError("Only the Main Administrator can manage users.");
}

export const normaliseEmail = (e: string) => e.trim().toLowerCase();

export async function findUserByEmail(store: DataStore, email: string): Promise<UserRecord | null> {
  const e = normaliseEmail(email);
  return (await store.list<UserRecord>("users")).find((u) => u.email === e) ?? null;
}

export async function createCoordinator(
  store: DataStore,
  actor: Actor,
  input: { email: string; name: string; grants?: unknown }
): Promise<UserRecord> {
  requireAdmin(actor);
  const email = normaliseEmail(input.email ?? "");
  const name = (input.name ?? "").trim();
  if (!EMAIL.test(email)) throw new ValidationError("Enter a valid email address.", { email: "Invalid email" });
  if (name.length < 2) throw new ValidationError("Enter the coordinator’s name.", { name: "Required" });
  if (await findUserByEmail(store, email)) throw new ConflictError("That email is already authorised.");
  const user: UserRecord = {
    id: newId("usr"),
    email,
    name,
    role: "coordinator", // Role is never taken from input: no privilege escalation.
    active: true,
    grants: sanitizeGrants(input.grants),
    createdAt: nowIso(),
  };
  await store.insert("users", user);
  await logActivity(store, actor, { action: "user.create", resource: "users", itemId: user.id, itemLabel: email, next: { name, grants: user.grants } });
  return user;
}

export async function updateCoordinator(
  store: DataStore,
  actor: Actor,
  id: string,
  input: { name?: string; active?: boolean; grants?: unknown }
): Promise<UserRecord> {
  requireAdmin(actor);
  const user = await store.get<UserRecord>("users", id);
  if (!user) throw new NotFoundError("User not found.");
  if (user.role === "main_admin") throw new ForbiddenError("The Main Administrator account cannot be modified here.");
  const patch: Partial<UserRecord> = {};
  if (typeof input.name === "string" && input.name.trim().length >= 2) patch.name = input.name.trim();
  if (typeof input.active === "boolean") patch.active = input.active;
  if (input.grants !== undefined) patch.grants = sanitizeGrants(input.grants);
  const updated = await store.update<UserRecord>("users", id, patch);
  await logActivity(store, actor, {
    action: input.active === false ? "user.revoke" : "user.update",
    resource: "users",
    itemId: id,
    itemLabel: user.email,
    previous: { active: user.active, grants: user.grants },
    next: { active: updated!.active, grants: updated!.grants },
  });
  return updated!;
}

export async function deleteCoordinator(store: DataStore, actor: Actor, id: string): Promise<void> {
  requireAdmin(actor);
  const user = await store.get<UserRecord>("users", id);
  if (!user) throw new NotFoundError("User not found.");
  if (user.role === "main_admin") throw new ForbiddenError("The Main Administrator account cannot be deleted.");
  await store.remove("users", id);
  await logActivity(store, actor, { action: "user.delete", resource: "users", itemId: id, itemLabel: user.email });
}
