/**
 * Service registry. The ONLY place that knows which backend adapter is active.
 * To add Supabase/Firebase/Appwrite: create src/adapters/<name>/index.ts
 * exporting `create<Name>Services(): Services` and add a case below.
 */
import { env } from "@/config/env";
import { createDevServices } from "@/adapters/dev";
import type { Services } from "./store";

const g = globalThis as unknown as { __prodothonServices?: Services };

export function getServices(): Services {
  if (!g.__prodothonServices) {
    switch (env.backendProvider) {
      case "dev":
        g.__prodothonServices = createDevServices();
        break;
      case "supabase":
      case "firebase":
      case "appwrite":
        throw new Error(
          `BACKEND_PROVIDER="${env.backendProvider}" is not implemented yet. Implement the adapter described in docs/DEVELOPMENT_HANDOFF.md.`
        );
      default:
        throw new Error(`Unknown BACKEND_PROVIDER "${env.backendProvider}".`);
    }
  }
  return g.__prodothonServices;
}
