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
    ['UK national with trunk 0', '07911 123456', '44', '+447911123456'],
    ['US national', '415 555 0132', '1', '+14155550132'],
    ['Italy keeps its 0', '06 1234 5678', '39', '+390612345678'],
    ['typed +code wins over the picked country', '+1 415-555-0132', '44', '+14155550132'],
  ])('with picked country: %s', (_label, input, dial, expected) => {
    expect(normalizePhone(input, dial)).toBe(expected);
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
    ['India number not starting 6-9', '1234567890'],
    ['India number too long', '98765432109'],
  ])('rejects %s', (_label, input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});
