/**
 * DEVELOPMENT-ONLY data store: one JSON file on disk.
 * Not suitable for production: no concurrency across processes, no backups,
 * no access control beyond the app's own checks.
 */
import fs from "node:fs/promises";
import path from "node:path";
import type { DataStore } from "@/services/store";
import type { CollectionName, Doc } from "@/domain/types";
import { migrateSeed, type SeedDb } from "@/domain/seed";

export class JsonFileStore implements DataStore {
  private db: SeedDb | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private file: string,
    private seed: () => SeedDb
  ) {}

  /** Serialise all operations so reads/writes never interleave. */
  private run<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(fn, fn);
    this.queue = next.catch(() => undefined);
    return next;
  }

  private async load(): Promise<SeedDb> {
    if (this.db) return this.db;
    try {
      this.db = JSON.parse(await fs.readFile(this.file, "utf8")) as SeedDb;
    } catch {
      this.db = this.seed();
      await this.persist(false);
    }
    // Make sure collections added in later versions exist.
    const fresh = this.seed();
    for (const k of Object.keys(fresh)) if (!this.db[k]) this.db[k] = [];
    // Upgrade older dev databases (replaces only untouched legacy sample content).
    if (migrateSeed(this.db, fresh)) await this.persist(false);
    return this.db;
  }

  /**
   * `strict` (default) = admin writes: failures must surface. The initial seed / migration is best-effort so a
   * read-only filesystem (e.g. a serverless host) still serves the site from memory instead of failing every page.
   */
  private async persist(strict = true) {
    try {
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(this.db, null, 2), "utf8");
      await fs.rename(tmp, this.file);
    } catch (err) {
      if (strict) throw err;
      console.warn("[dev store] could not write the data file; serving from memory (set DEV_DATA_DIR to a writable folder).");
    }
  }

  list<T extends Doc = Doc>(collection: CollectionName): Promise<T[]> {
    return this.run(async () => structuredClone((await this.load())[collection] ?? []) as T[]);
  }

  get<T extends Doc = Doc>(collection: CollectionName, id: string): Promise<T | null> {
    return this.run(async () => {
      const hit = ((await this.load())[collection] ?? []).find((d) => d.id === id);
      return hit ? (structuredClone(hit) as T) : null;
    });
  }

  insert<T extends Doc = Doc>(collection: CollectionName, doc: T): Promise<T> {
    return this.run(async () => {
      const db = await this.load();
      db[collection] = db[collection] ?? [];
      if (db[collection].some((d) => d.id === doc.id)) throw new Error(`Duplicate id ${doc.id} in ${collection}`);
      db[collection].push(structuredClone(doc));
      await this.persist();
      return structuredClone(doc);
    });
  }

  update<T extends Doc = Doc>(collection: CollectionName, id: string, patch: Partial<T>): Promise<T | null> {
    return this.run(async () => {
      const db = await this.load();
      const idx = (db[collection] ?? []).findIndex((d) => d.id === id);
      if (idx < 0) return null;
      const merged = { ...db[collection][idx], ...structuredClone(patch), id } as Doc;
      db[collection][idx] = merged;
      await this.persist();
      return structuredClone(merged) as T;
    });
  }

  remove(collection: CollectionName, id: string): Promise<boolean> {
    return this.run(async () => {
      const db = await this.load();
      const before = (db[collection] ?? []).length;
      db[collection] = (db[collection] ?? []).filter((d) => d.id !== id);
      const changed = db[collection].length !== before;
      if (changed) await this.persist();
      return changed;
    });
  }
}
