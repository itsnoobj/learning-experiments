# auth

Optional Google sign-in via Supabase. Mounted in `app/layout.tsx`. Signed in, completed chapters sync to the `progress` table; signed out, nothing happens.

- Exports (`index.ts`): `AuthProvider`, `AuthButton`, `SignInPrompt`, `useAuth`, `signInWithGoogle`, `signOut`.
- Sync logic is in `lib/progressSync.ts`; the client is `lib/supabase.ts`.
- Tests: `__tests__/` in this folder.
- Gotcha: `getSupabase()` is `null` without env vars (local dev, tests). Keep every path working when signed out.
