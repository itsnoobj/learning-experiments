# community

Phone-number-only WhatsApp waitlist: join, leave, and number normalization.

- Exports (`index.ts`): `WaitlistForm`, `LeaveWaitlistForm`, `WaitlistLink`, `normalizePhone`.
- Used by `app/community/page.tsx` and `app/layout.tsx` (`WaitlistLink`). Writes go through the `join_waitlist` and `leave_waitlist` RPCs in `supabase/schema.sql`.
- Tests: `__tests__/` in this folder.
- Gotcha: the `waitlist` table has no public access by design. Never query it directly; the DB check requires E.164 numbers, so run input through `normalizePhone` first.
