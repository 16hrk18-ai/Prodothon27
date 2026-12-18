import type { DataStore } from "@/services/store";
import type { Actor, CollectionName, Doc, UserRecord } from "@/domain/types";
import { buildSeed } from "@/domain/seed";

export class MemoryStore implements DataStore {
  db: Record<string, Doc[]>;
  constructor() {
    this.db = structuredClone(buildSeed("admin@example.invalid"));
  }
  async list<T extends Doc = Doc>(c: CollectionName) {
    return structuredClone(this.db[c] ?? []) as T[];
  }
  async get<T extends Doc = Doc>(c: CollectionName, id: string) {
    const d = (this.db[c] ?? []).find((x) => x.id === id);
    return d ? (structuredClone(d) as T) : null;
  }
  async insert<T extends Doc = Doc>(c: CollectionName, doc: T) {
    (this.db[c] ??= []).push(structuredClone(doc));
    return structuredClone(doc);
  }
  async update<T extends Doc = Doc>(c: CollectionName, id: string, patch: Partial<T>) {
    const i = (this.db[c] ?? []).findIndex((x) => x.id === id);
    if (i < 0) return null;
    this.db[c][i] = { ...this.db[c][i], ...structuredClone(patch), id } as Doc;
    return structuredClone(this.db[c][i]) as T;
  }
  async remove(c: CollectionName, id: string) {
    const n = (this.db[c] ?? []).length;
    this.db[c] = (this.db[c] ?? []).filter((x) => x.id !== id);
    return this.db[c].length !== n;
  }
}

export async function actorFor(store: MemoryStore, id: string): Promise<Actor> {
  const u = (await store.get<UserRecord>("users", id))!;
  return { id: u.id, email: u.email, name: u.name, role: u.role, active: u.active, grants: u.grants };
}

export const ADMIN = "usr_main_admin";
export const COORD_EVENT1 = "usr_coord_event1";
export const COORD_MEDIA = "usr_coord_media";
