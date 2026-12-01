# auth

Optional Google sign-in (Google's own button, ID token handed to Supabase `signInWithIdToken`, so users never see a `supabase.co` address). Mounted in `app/layout.tsx`. Signed in, completed chapters sync to the `progress` table; signed out, nothing happens.

- Exports (`index.ts`): `AuthProvider`, `AuthButton`, `SignInPrompt`, `useAuth`, `signOut`.
- Google script, nonce and callback: `lib/googleIdentity.ts`. Needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (public) and the site origin listed under "Authorized JavaScript origins" for that OAuth client.
- The sign-in prompt shows only on a mission `/result` page, after the story is done.
- Sync logic is in `lib/progressSync.ts`; the client is `lib/supabase.ts`.
- Tests: `__tests__/` in this folder.
- Gotcha: `getSupabase()` is `null` without env vars (local dev, tests). Keep every path working when signed out.
