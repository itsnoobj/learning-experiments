const E164 = /^\+[1-9][0-9]{7,14}$/;
const INDIA_MOBILE = /^\+91[6-9][0-9]{9}$/;

/**
 * Turn what a user typed into an E.164 number, or `null` if it is not one.
 * A leading "+" means the user typed the full international number and
 * `dial` (digits of the country picked in the form, default India) is ignored.
 * Otherwise `dial` is prepended and one leading trunk "0" is dropped, except
 * in Italy (+39) where the 0 is part of the number.
 * The E.164 regex matches the CHECK constraint on `waitlist.phone` so the
 * database never rejects a number this function accepted.
 * ponytail: only India gets a per-country length rule. Other countries pass
 * on the E.164 shape alone; upgrade path is libphonenumber-js if junk numbers appear.
 */
export function normalizePhone(input: string, dial = '91'): string | null {
  const cleaned = input.replace(/[\s\-()[\]]/g, '');
  const national = dial === '39' ? cleaned : cleaned.replace(/^0/, '');
  const candidate = cleaned.startsWith('+') ? cleaned : `+${dial}${national}`;

  if (!E164.test(candidate)) return null;
  return candidate.startsWith('+91') && !INDIA_MOBILE.test(candidate) ? null : candidate;
}
