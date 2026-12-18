// Deletes the dev JSON database + uploads so the seed data is re-created on next start.
// STOP THE SERVER FIRST (it caches the database in memory).
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve(process.cwd(), process.env.DEV_DATA_DIR || ".data");
if (fs.existsSync(dir)) {
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`Removed ${dir}. Seed data will be recreated on next start.`);
} else {
  console.log(`Nothing to reset (${dir} does not exist).`);
}
