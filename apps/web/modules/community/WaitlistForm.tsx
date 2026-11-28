'use client';

import { useState, type FormEvent } from 'react';
import { getSupabase } from '@/lib/supabase';
import { normalizePhone } from './normalizePhone';

const CSS = `
.waitlist-field:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
.waitlist-submit:disabled { opacity: 0.6; cursor: default; }
`;

const DISCLAIMER =
  'We only ask for your phone number. It is used only to add you to the Human Dynamics WhatsApp community once about 100 people have joined. We never ask your name, never share it, and never use it for anything else. Want it deleted? Message us and we will remove it.';

const PHONE_ERROR = 'Enter a valid phone number, for example +91 98765 43210.';

type Status = 'idle' | 'sending' | 'done';

/**
 * One-field WhatsApp waitlist form. The phone number lives only in component
 * state and the RPC call: it is never logged or stored in the browser.
 * Duplicates succeed silently (the RPC ignores them) so the form cannot be
 * used to check whether someone else's number is on the list.
 */
export function WaitlistForm() {
  const [phone, setPhone] = useState('+91 ');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === 'sending') return;

    const normalized = normalizePhone(phone);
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
      <style>{CSS}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <label htmlFor="waitlist-phone" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
          Phone number
        </label>
        <input
          id="waitlist-phone"
          className="waitlist-field"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={error === PHONE_ERROR}
          aria-describedby={error ? 'waitlist-error' : undefined}
          style={{
            boxSizing: 'border-box',
            width: '100%',
            minHeight: '44px',
            padding: '0.5rem 0.75rem',
            fontSize: '1rem',
            fontFamily: 'var(--font-primary)',
            color: 'var(--color-text)',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
          }}
        />
      </div>

      <p
        style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--color-text-dim)' }}
      >
        {DISCLAIMER}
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
