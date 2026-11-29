import { describe, it, expect } from 'vitest';
import { countryOptions, dialFor, DEFAULT_COUNTRY } from '../countries';

describe('countries', () => {
  const options = countryOptions();

  it('lists every country once with a +code label', () => {
    expect(new Set(options.map((o) => o.iso)).size).toBe(options.length);
    expect(options.length).toBeGreaterThan(200);
    expect(options.find((o) => o.iso === 'IN')?.label).toBe('India (+91)');
    expect(options.find((o) => o.iso === 'BS')?.label).toBe('Bahamas (+1 242)');
  });

  it('resolves a real name for every country, not a bare ISO code', () => {
    for (const o of options) expect(o.label).not.toMatch(/^[A-Z]{2} \(/);
  });

  it('every dial code is digits only, so E.164 stays valid', () => {
    for (const o of options) expect(o.dial).toMatch(/^[1-9][0-9]{0,3}$/);
  });

  it('falls back to the default country for an unknown code', () => {
    expect(dialFor(DEFAULT_COUNTRY)).toBe('1');
    expect(dialFor('ZZ')).toBe('1');
  });
});
