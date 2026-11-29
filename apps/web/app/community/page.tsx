import Link from 'next/link';
import { LeaveWaitlistForm, WaitlistForm } from '@/modules/community';

export const metadata = {
  title: 'Community waitlist — Human Dynamics',
  description: 'Join the waitlist for the Human Dynamics WhatsApp community. Phone number only.',
};

export default function CommunityPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg)',
        color: 'var(--color-text)',
        fontFamily: 'var(--font-primary)',
      }}
    >
      <div style={{ maxWidth: '620px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: '44px',
            color: 'var(--color-text)',
            fontSize: '0.9rem',
            textDecoration: 'none',
          }}
        >
          🏠 Home
        </Link>

        <header style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
          <h1
            style={{
              fontSize: 'clamp(1.8rem, 5vw, 2.4rem)',
              fontWeight: 700,
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            Community waitlist
          </h1>
          <p
            style={{
              fontSize: '1.05rem',
              color: 'var(--color-text-dim)',
              marginTop: '0.6rem',
              lineHeight: 1.6,
            }}
          >
            We are starting a WhatsApp community for people who want to talk through the stories and
            the situations behind them. Leave your number and we will add you.
          </p>
        </header>

        <WaitlistForm />

        <details
          style={{
            marginTop: '2.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <summary
            style={{ cursor: 'pointer', minHeight: '44px', fontWeight: 600, fontSize: '0.95rem' }}
          >
            Already joined? Remove my number
          </summary>
          <div style={{ marginTop: '1rem' }}>
            <LeaveWaitlistForm />
          </div>
        </details>
      </div>
    </main>
  );
}
