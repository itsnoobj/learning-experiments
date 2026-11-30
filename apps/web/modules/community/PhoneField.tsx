'use client';

import { useMemo } from 'react';
import { countryOptions } from './countries';

/** Shared by the join and remove forms. Inline styles cannot do :focus-visible, so it lives here. */
export const PHONE_FIELD_CSS = `
.waitlist-field:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
.waitlist-submit:disabled { opacity: 0.6; cursor: default; }
`;

export const PHONE_ERROR =
  'Enter a valid phone number for the country you picked, for example 415 555 0132.';

const FIELD_STYLE = {
  boxSizing: 'border-box',
  minHeight: '44px',
  padding: '0.5rem 0.75rem',
  fontSize: '1rem',
  fontFamily: 'var(--font-primary)',
  color: 'var(--color-text)',
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius)',
} as const;

type Props = {
  id: string;
  label: string;
  country: string;
  phone: string;
  onCountry: (iso: string) => void;
  onPhone: (value: string) => void;
  invalid: boolean;
  errorId?: string;
};

/** Country dropdown + national-number input, labelled as one "Phone number" field. */
export function PhoneField({
  id,
  label,
  country,
  phone,
  onCountry,
  onPhone,
  invalid,
  errorId,
}: Props) {
  const countries = useMemo(() => countryOptions(), []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <label htmlFor={id} style={{ fontWeight: 600, fontSize: '0.95rem' }}>
        {label}
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <select
          aria-label="Country"
          className="waitlist-field"
          value={country}
          onChange={(e) => onCountry(e.target.value)}
          style={{ ...FIELD_STYLE, flex: '1 1 12rem', minWidth: 0 }}
        >
          {countries.map((c) => (
            <option key={c.iso} value={c.iso} suppressHydrationWarning>
              {c.label}
            </option>
          ))}
        </select>
        <input
          id={id}
          className="waitlist-field"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="415 555 0132"
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={errorId}
          style={{ ...FIELD_STYLE, flex: '2 1 12rem', minWidth: 0 }}
        />
      </div>
    </div>
  );
}
