import type { Metadata } from 'next';

import { listChapterIds } from '@/lib/content';
import shortLinks from '../../../../content/short-links.json';

import StoryPage, { generateMetadata as storyMetadata } from '../story/[id]/page';

export const dynamicParams = false;

interface ShortPageProps {
  params: Promise<{ short: string }>;
}

/** `/N` opens the chapter listed in `content/short-links.json`, else chapter N itself. */
function resolveShortLink(short: string): string {
  return (shortLinks as Record<string, string>)[short] ?? short;
}

export async function generateStaticParams() {
  const ids = await listChapterIds();
  const shorts = new Set([...Object.keys(shortLinks), ...ids.filter((id) => /^\d+$/.test(id))]);
  return [...shorts].map((short) => ({ short }));
}

export async function generateMetadata({ params }: ShortPageProps): Promise<Metadata> {
  const { short } = await params;
  return storyMetadata({ params: Promise.resolve({ id: resolveShortLink(short) }) });
}

export default async function ShortLinkPage({ params }: ShortPageProps) {
  const { short } = await params;
  return StoryPage({ params: Promise.resolve({ id: resolveShortLink(short) }) });
}
