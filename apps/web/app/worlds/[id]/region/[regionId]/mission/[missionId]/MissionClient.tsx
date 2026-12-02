import Link from 'next/link';

import { ChapterVisual, AudioPlayer, ShareStory, StoryView } from '@/modules/story';
import type { LoadedChapter } from '@/lib/content';
import { getKeyTakeaway } from '@/lib/articleSeo';
import { shareUrl } from '@/lib/shareUrl';

import { GameAwareLink } from './GameAwareLink';

/** Props for {@link MissionClient}. */
export interface MissionClientProps {
  /** The chapter to render, loaded on the server by mission id. */
  chapter: LoadedChapter;
  /** Owning world id (route param). */
  worldId: string;
  /** Owning region id (route param). */
  regionId: string;
  /** Mission id (route param) — same value as the chapter/quiz id. */
  missionId: string;
  /** Next mission href, or null if there is no next mission available. */
  nextMissionHref: string | null;
}

/**
 * Mission page body. Rendered on the server so the full chapter text is in the
 * static HTML. The four links that depend on `?from=game` are
 * {@link GameAwareLink} leaves that switch target after hydration.
 */
export function MissionClient({
  chapter,
  worldId,
  regionId,
  missionId,
  nextMissionHref,
}: MissionClientProps) {
  const base = `/worlds/${worldId}/region/${regionId}/mission/${missionId}`;

  // The quiz lives directly under the mission; carry the game context through
  // so the quiz → result flow can route back into the game.
  const quizHref = `${base}/quiz`;
  const mapHref = `/worlds/${worldId}/region/${regionId}`;
  const gameHref = '/game?resume=1';

  const shareProps = {
    title: chapter.title,
    takeaway: getKeyTakeaway(chapter.sections) ?? '',
    url: shareUrl(missionId),
  };

  return (
    <main className="max-w-[620px] mx-auto px-4 pb-12">
      <nav className="sticky top-0 z-10 flex items-center gap-3 py-3 whitespace-nowrap pr-36 min-[900px]:pr-56 min-[1380px]:pr-0 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <Link href="/" className="text-sm text-[var(--color-text)] no-underline">
          🏠
        </Link>
        <GameAwareLink
          href={mapHref}
          gameHref={gameHref}
          label="← Map"
          gameLabel="← Game"
          className="text-sm text-[var(--color-text)]"
        />
        <span className="ml-auto text-xs text-[var(--color-text-dim)]">Chapter {chapter.id}</span>
      </nav>

      <section className="mt-6">
        <ChapterVisual
          src={`/content/${chapter.visual.replace('.svg', '.png')}`}
          alt="Chapter illustration"
        />
      </section>

      <section className="mt-4">
        <AudioPlayer src={`/content/${chapter.audio}`} />
      </section>

      <section className="mt-4">
        <ShareStory {...shareProps} />
      </section>

      <section className="mt-6">
        <StoryView
          title={chapter.title}
          sections={chapter.sections}
          takeaway={getKeyTakeaway(chapter.sections)}
        />
      </section>

      <nav className="mt-8 flex flex-col gap-3" aria-label="What to do next">
        <div>
          <ShareStory {...shareProps} />
        </div>
        <GameAwareLink
          href={quizHref}
          gameHref={`${quizHref}?from=game`}
          label="Test Your Understanding →"
          className="block w-full py-3 text-center font-bold uppercase tracking-wider"
          style={{
            color: 'var(--color-bg)',
            backgroundColor: 'var(--color-gold)',
            fontSize: '0.95rem',
            letterSpacing: '0.06em',
            borderRadius: 'var(--radius, 0)',
          }}
        />

        <div className="flex gap-3">
          {nextMissionHref && (
            <GameAwareLink
              href={nextMissionHref}
              gameHref={`${nextMissionHref}?from=game`}
              label="Next Story →"
              className="flex-1 block py-2.5 text-center text-sm font-semibold uppercase tracking-wider"
              style={{
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius, 0)',
                letterSpacing: '0.04em',
              }}
            />
          )}
          <GameAwareLink
            href={mapHref}
            gameHref={gameHref}
            label="🗺 Mission Map"
            gameLabel="🎮 Back to Game"
            className="flex-1 block py-2.5 text-center text-sm font-semibold uppercase tracking-wider"
            style={{
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius, 0)',
              letterSpacing: '0.04em',
            }}
          />
        </div>
      </nav>
    </main>
  );
}
