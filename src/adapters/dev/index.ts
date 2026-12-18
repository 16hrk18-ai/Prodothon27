/**
 * DEVELOPMENT adapter bundle.
 *
 *  ⚠ NOT PRODUCTION-SECURE. Auth is "authorised email + one shared dev
 *  password"; data is a local JSON file. Replace with a real provider
 *  adapter before launch (see docs/DEVELOPMENT_HANDOFF.md).
 */
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { env } from "@/config/env";
import { buildSeed } from "@/domain/seed";
import { findUserByEmail } from "@/domain/users";
import type { AuthService, Services } from "@/services/store";
import { JsonFileStore } from "./jsonStore";
import { DevStorage } from "./devStorage";

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function createDevServices(): Services {
  const dir = path.resolve(process.cwd(), env.devDataDir);
  const store = new JsonFileStore(path.join(dir, "db.json"), () => buildSeed(env.devMainAdminEmail));
  const storage = new DevStorage(path.join(dir, "uploads"));

  const auth: AuthService = {
    async signIn(email, password) {
      const expected = env.devAuthPassword;
      if (!expected) throw new Error("DEV_AUTH_PASSWORD is not set. Copy .env.example to .env.local and set it.");
      const user = await findUserByEmail(store, email);
      // Always compare, so response time does not reveal whether the email is authorised.
      const passOk = safeEqual(password, expected);
      if (!user || !user.active || !passOk) return null;
      return { userId: user.id };
    },
  };

  if (process.env.NODE_ENV === "production") {
    console.warn("[prodothon] ⚠ Running the DEVELOPMENT backend adapter in production mode. Auth and storage are NOT production-secure.");
  }
  return { store, storage, auth };
}
