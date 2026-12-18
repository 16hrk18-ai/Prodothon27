# Firebase adapter — NOT IMPLEMENTED

Provider not selected yet. If Firebase is chosen:

1. Create `index.ts` here exporting `createFirebaseServices(): Services` (see `../dev/index.ts`).
2. Implement `DataStore` (list/get/insert/update/remove) against the collections in `docs/DATABASE_SCHEMA.md`.
3. Implement `StorageService` with the provider's file storage (public bucket for published images).
4. Replace the dev `AuthService` with the provider's real auth (email link / OAuth restricted to authorised emails)
   and update `src/auth/session.ts` + `src/auth/guard.ts` to resolve the user from the provider session.
5. Enforce the same rules at the database level (RLS / security rules) as defence in depth — the app-level checks in
   `src/domain/permissions.ts` must remain the source of truth.
6. Register the adapter in `src/services/index.ts` and set `BACKEND_PROVIDER=firebase`.
