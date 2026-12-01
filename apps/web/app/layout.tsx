import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import localFont from 'next/font/local';
import { ThemeProvider } from './theme-provider';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { ShareStoryButton } from '@/shared/components/ShareStoryButton';
import { ServiceWorkerRegister } from './ServiceWorkerRegister';
import { AuthProvider, AuthButton } from '@/modules/auth';
import { WaitlistLink } from '@/modules/community';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/seo';
import './globals.css';

// Self-hosted so `next build` never fetches Google Fonts. See app/fonts/README.md.
const ibmPlexSans = localFont({
  src: './fonts/ibm-plex-sans-latin-wght.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-ibm-plex-sans',
  display: 'swap',
});

// OG image: a real 1200x630 PNG (`/og-image.png`) is the primary image since
// most social platforms (Facebook, LinkedIn, iMessage, WhatsApp, Slack) do NOT
// render SVG previews. The PNG was generated from `/og-image.svg` via:
//   rsvg-convert -w 1200 -h 630 public/og-image.svg -o public/og-image.png
// Regenerate the PNG after editing the SVG so the two stay in sync.

const OG_IMAGE = '/og-image.png';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Human Dynamics',
  },
  icons: {
    apple: '/icon-192.png',
  },
  other: {
    // Explicit legacy apple tag for older iOS Safari. Next emits the modern
    // `mobile-web-app-capable` from appleWebApp.capable; this adds the apple-prefixed one.
    'apple-mobile-web-app-capable': 'yes',
  },
  openGraph: {
    title: SITE_NAME,
    description: 'Stories to navigate difficult bosses, unfair promotions, and hard decisions.',
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: 'Stories to navigate difficult bosses, unfair promotions, and hard decisions.',
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: '#DAA520',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={ibmPlexSans.variable} suppressHydrationWarning>
      <body>
        {/* Cloudflare Web Analytics — cookie-free, privacy-respecting */}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "2645cf3afbfd40e48ac89a8621027548"}'
        />
        <ServiceWorkerRegister />
        <ThemeProvider>
          <nav
            style={{
              position: 'fixed',
              top: '1rem',
              right: '6.5rem',
              zIndex: 50,
              display: 'flex',
              gap: '0.3rem',
            }}
          >
            <Link
              href="/why"
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--color-text-dim)',
                textDecoration: 'none',
                padding: '0.4rem 0.55rem',
                border: '1px solid var(--color-border)',
                borderRadius: '9999px',
                background: 'var(--color-surface)',
                whiteSpace: 'nowrap',
              }}
            >
              Why this?
            </Link>
            <WaitlistLink />
            <AuthButton />
          </nav>
          <ThemeToggle />
          <ShareStoryButton />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
