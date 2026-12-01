import Link from 'next/link';
import { CONTACT_EMAIL } from '@/lib/seo';

export const metadata = {
  title: 'Privacy — Human Dynamics',
  description:
    'What Human Dynamics collects (Google email, completed stories, waitlist phone number), why, and how to delete it.',
};

const UPDATED = '1 December 2026';

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: 'Reading without an account',
    body: [
      'You can read every story without signing in. Your progress is then kept only in your own browser (local storage) and never leaves your device.',
    ],
  },
  {
    title: 'If you sign in with Google',
    body: [
      'We receive your email address and the basic profile Google sends (name and photo). We use your account only to link your completed stories to you, so your count matches on every device.',
      'We store: your account id, your email, and the ids of the stories you completed. Nothing else about how you read.',
      "Signing in loads Google's sign-in script (accounts.google.com) on the page. It loads only when you press a sign-in button, not on every page.",
    ],
  },
  {
    title: 'If you join the community waitlist',
    body: [
      'We store your phone number, and nothing else: no name, no email. It is used only to add you to the Human Dynamics WhatsApp community.',
      'You do not need an account to join. We never share the list, and no one can read it through the website.',
    ],
  },
  {
    title: 'Where data lives',
    body: [
      'Accounts, progress and the waitlist are stored in Supabase (Mumbai, India). The website is hosted on GitHub Pages.',
      'We use Cloudflare Web Analytics for page-view counts. It sets no cookies and does not track you across sites.',
    ],
  },
  {
    title: 'Delete your data',
    body: [
      'Phone number: remove it yourself with the "Remove my number" form on the community waitlist page.',
      `Account and progress: email ${CONTACT_EMAIL} from the address on your Google account and we will delete it.`,
      'We never sell your data.',
    ],
  },
];

export default function PrivacyPage() {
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
            Privacy
          </h1>
          <p
            style={{
              fontSize: '1.05rem',
              color: 'var(--color-text-dim)',
              marginTop: '0.6rem',
              lineHeight: 1.6,
            }}
          >
            We collect as little as possible. Here is exactly what, and why. Last updated {UPDATED}.
          </p>
        </header>

        {SECTIONS.map(({ title, body }) => (
          <section key={title} style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.5rem' }}>{title}</h2>
            {body.map((text) => (
              <p key={text} style={{ lineHeight: 1.7, margin: '0 0 0.6rem', fontSize: '0.95rem' }}>
                {text}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
