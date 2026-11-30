'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { getSupabase } from '@/lib/supabase';
import { DEFAULT_COUNTRY, dialFor } from './countries';
import { normalizePhone } from './normalizePhone';
import { PHONE_ERROR, PHONE_FIELD_CSS, PhoneField } from './PhoneField';

const DISCLAIMER =
  'We only ask for your phone number. It is used only to add you to the Human Dynamics WhatsApp community. We never ask your name, never share it, and never use it for anything else.';

type Status = 'idle' | 'sending' | 'done';

/**
 * One-field WhatsApp waitlist form. The phone number lives only in component
 * state and the RPC call: it is never logged or stored in the browser.
 * Duplicates succeed silently (the RPC ignores them) so the form cannot be
 * used to check whether someone else's number is on the list.
 */
export function WaitlistForm() {
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === 'sending') return;

    const normalized = normalizePhone(phone, dialFor(country));
    if (!normalized) {
      setError(PHONE_ERROR);
      return;
    }
    if (!agreed) {
      setError('Please tick the box to agree before joining.');
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      setError('Waitlist is not available right now.');
      return;
    }

    setError('');
    setStatus('sending');
    try {
      const { error: rpcError } = await supabase.rpc('join_waitlist', { p_phone: normalized });
      if (rpcError) throw rpcError;
      setPhone('');
      setStatus('done');
    } catch {
      setError('Something went wrong. Please try again.');
      setStatus('idle');
    }
  }

  if (status === 'done') {
    return (
      <p
        role="status"
        style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-correct)' }}
      >
        You are on the list.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <style>{PHONE_FIELD_CSS}</style>

      <PhoneField
        id="waitlist-phone"
        label="Phone number"
        country={country}
        phone={phone}
        onCountry={setCountry}
        onPhone={setPhone}
        invalid={error === PHONE_ERROR}
        errorId={error ? 'waitlist-error' : undefined}
      />

      <p
        style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--color-text-dim)' }}
      >
        {DISCLAIMER} Want it deleted? Remove your number any time with the form below.
      </p>
      <p style={{ margin: 0, fontSize: '0.85rem' }}>
        <Link href="/privacy" style={{ color: 'var(--color-text)' }}>
          Read the privacy policy
        </Link>
      </p>

      {/* The label wraps the checkbox so the whole row is a 44px-tall tap target. */}
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          minHeight: '44px',
          fontSize: '0.95rem',
        }}
      >
        <input
          className="waitlist-field"
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          style={{ width: '24px', height: '24px', flexShrink: 0, accentColor: 'var(--color-gold)' }}
        />
        I agree to be added to the WhatsApp community.
      </label>

      {error && (
        <p
          id="waitlist-error"
          role="alert"
          style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-wrong)' }}
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="waitlist-field waitlist-submit"
        disabled={status === 'sending'}
        style={{
          minHeight: '44px',
          padding: '0.75rem 1.5rem',
          border: '2px solid var(--color-gold)',
          borderRadius: 'var(--radius)',
          backgroundColor: 'var(--color-gold)',
          color: '#1A1A1A',
          fontFamily: 'var(--font-primary)',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {status === 'sending' ? 'Joining…' : 'Join the waitlist'}
      </button>
    </form>
  );
}
