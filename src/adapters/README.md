# Backend adapters

The app talks to storage/auth **only** through the interfaces in `src/services/store.ts`
(`DataStore`, `StorageService`, `AuthService`). All business rules (permissions,
approval workflow, activity log) live in `src/domain/` and are adapter-independent.

| Folder       | Status                                   |
| ------------ | ---------------------------------------- |
| `dev/`       | Implemented. Local JSON file. **Not production-secure.** |
| `supabase/`  | Not implemented — guide only             |
| `firebase/`  | Not implemented — guide only             |
| `appwrite/`  | Not implemented — guide only             |

The production provider has **not been chosen**. See `docs/DEVELOPMENT_HANDOFF.md`
("Connecting the production backend") for the step-by-step checklist.
