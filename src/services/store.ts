/**
 * DataStore — the ONLY interface the domain/service layer uses to persist data.
 *
 * To adopt Supabase / Firebase / Appwrite, implement this interface in
 * `src/adapters/<provider>/` and register it in `src/services/index.ts`.
 * See docs/DEVELOPMENT_HANDOFF.md.
 */
import type { CollectionName, Doc } from "@/domain/types";

export interface DataStore {
  list<T extends Doc = Doc>(collection: CollectionName): Promise<T[]>;
  get<T extends Doc = Doc>(collection: CollectionName, id: string): Promise<T | null>;
  insert<T extends Doc = Doc>(collection: CollectionName, doc: T): Promise<T>;
  /** Shallow-merge `patch` into the document. Returns null if it does not exist. */
  update<T extends Doc = Doc>(collection: CollectionName, id: string, patch: Partial<T>): Promise<T | null>;
  remove(collection: CollectionName, id: string): Promise<boolean>;
}

/** File storage for uploads (images, PDFs). */
export interface StorageService {
  /** Persist a file and return a URL (or site path) that can be stored on content items. */
  save(file: { name: string; type: string; data: Uint8Array }): Promise<{ url: string }>;
  /** Read a previously saved file (used by the dev media route). */
  read(name: string): Promise<{ data: Uint8Array; type: string } | null>;
}

/** Identity of the signed-in dashboard user, resolved by the AuthService. */
export interface AuthService {
  /** Verify credentials. Dev adapter: authorised email + shared dev password. */
  signIn(email: string, password: string): Promise<{ userId: string } | null>;
}

export interface Services {
  store: DataStore;
  storage: StorageService;
  auth: AuthService;
}
