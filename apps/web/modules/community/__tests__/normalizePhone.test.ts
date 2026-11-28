import { describe, it, expect } from 'vitest';
import { normalizePhone } from '../normalizePhone';

describe('normalizePhone', () => {
  it.each([
    ['India 10-digit', '9876543210', '+919876543210'],
    ['India 10-digit with spaces', '98765 43210', '+919876543210'],
    ['+91 with spaces', '+91 98765 43210', '+919876543210'],
    ['+91 with dashes and brackets', '+91 (98765)-43210', '+919876543210'],
    ['0-prefixed', '09876543210', '+919876543210'],
    ['US +1', '+1 415-555-0132', '+14155550132'],
  ])('%s', (_label, input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    ['empty', ''],
    ['only the prefilled +91', '+91 '],
    ['too short', '+91 12345'],
    ['too short, no plus', '12345'],
    ['letters', 'call me maybe'],
    ['letters mixed in', '+91 98765abcde'],
    ['too long', '+1234567890123456'],
    ['+ in the middle', '98765+43210'],
    ['country code starting 0', '+0123456789'],
    ['no plus, 12 digits', '919876543210'],
  ])('rejects %s', (_label, input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});
