/** DEVELOPMENT-ONLY file storage: writes uploads to DEV_DATA_DIR/uploads and serves them via /api/media. */
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { StorageService } from "@/services/store";

export const ALLOWED_UPLOADS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const NAME_RE = /^[a-f0-9]{24}\.(png|jpg|webp|gif|svg|pdf)$/;
const MIME_BY_EXT = Object.fromEntries(Object.entries(ALLOWED_UPLOADS).map(([m, e]) => [e, m]));

export class DevStorage implements StorageService {
  constructor(private dir: string) {}

  async save(file: { name: string; type: string; data: Uint8Array }) {
    const ext = ALLOWED_UPLOADS[file.type];
    if (!ext) throw new Error("Unsupported file type.");
    if (file.data.byteLength > MAX_UPLOAD_BYTES) throw new Error("File is too large (max 5 MB).");
    await fs.mkdir(this.dir, { recursive: true });
    const name = `${randomBytes(12).toString("hex")}.${ext}`;
    await fs.writeFile(path.join(this.dir, name), file.data);
    return { url: `/api/media/${name}` };
  }

  async read(name: string) {
    if (!NAME_RE.test(name)) return null;
    try {
      const data = await fs.readFile(path.join(this.dir, name));
      return { data: new Uint8Array(data), type: MIME_BY_EXT[name.split(".").pop()!] };
    } catch {
      return null;
    }
  }
}
