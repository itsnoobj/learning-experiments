'use client';

import { useState, type FormEvent } from 'react';
import { getSupabase } from '@/lib/supabase';
import { dialFor, DEFAULT_COUNTRY } from './countries';
import { normalizePhone } from './normalizePhone';
import { PHONE_ERROR, PHONE_FIELD_CSS, PhoneField } from './PhoneField';

type Status = 'idle' | 'sending' | 'done';

/**
 * Self-service removal from the waitlist. The RPC deletes silently whether or
 * not the number was on the list, and the confirmation says "if", so this form
 * cannot be used to check who has joined.
 * ponytail: no proof of ownership (no SMS code), so anyone who knows a number
 * can remove it. Upgrade path: SMS/WhatsApp OTP if that is ever abused.
 */
export function LeaveWaitlistForm() {
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState('');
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
    const supabase = getSupabase();
    if (!supabase) {
      setError('Removal is not available right now.');
      return;
    }

    setError('');
    setStatus('sending');
    try {
      const { error: rpcError } = await supabase.rpc('leave_waitlist', { p_phone: normalized });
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
      <p role="status" style={{ margin: 0, fontWeight: 600, color: 'var(--color-correct)' }}>
        Done. If that number was on the list, it has been removed.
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
        id="leave-phone"
        label="Phone number to remove"
        country={country}
        phone={phone}
        onCountry={setCountry}
        onPhone={setPhone}
        invalid={error === PHONE_ERROR}
        errorId={error ? 'leave-error' : undefined}
      />
      {error && (
        <p
          id="leave-error"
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
          border: '2px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          backgroundColor: 'transparent',
          color: 'var(--color-text)',
          fontFamily: 'var(--font-primary)',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {status === 'sending' ? 'Removing…' : 'Remove my number'}
      </button>
    </form>
  );
}
