const E164 = /^\+[1-9][0-9]{7,14}$/;

/**
 * Turn what a user typed into an E.164 number, or `null` if it is not one.
 * Bare 10-digit and 0-prefixed 11-digit numbers are assumed to be Indian
 * because the form is prefilled with +91 and the first audience is in India.
 * The regex matches the CHECK constraint on `waitlist.phone` so the database
 * never rejects a number this function accepted.
 */
export function normalizePhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-()[\]]/g, '');

  let candidate = cleaned;
  if (/^\d{10}$/.test(cleaned)) candidate = `+91${cleaned}`;
  else if (/^0\d{10}$/.test(cleaned)) candidate = `+91${cleaned.slice(1)}`;

  return E164.test(candidate) ? candidate : null;
}
