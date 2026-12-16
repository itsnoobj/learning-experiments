import Link from 'next/link';

import {
  ChapterVisual,
  AudioPlayer,
  ReadingProgress,
  ShareStory,
  StoryView,
  readingMinutes,
} from '@/modules/story';
import type { LoadedChapter } from '@/lib/content';
import { getKeyTakeaway } from '@/lib/articleSeo';
import { shareUrl } from '@/lib/shareUrl';

import { GameAwareLink } from './GameAwareLink';
import { MarkReadOnView } from './MarkReadOnView';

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

  const takeaway = getKeyTakeaway(chapter.sections);
  const minutes = readingMinutes(Object.values(chapter.sections).map((s) => s?.content ?? ''));

  return (
    <main className="max-w-[640px] mx-auto px-5 pb-16">
      <nav className="mission-nav sticky top-0 z-10 flex items-center gap-4 py-3 whitespace-nowrap pr-36 min-[900px]:pr-56 min-[1380px]:pr-0 bg-[var(--color-bg)]">
        <Link href="/" aria-label="Home" className="text-sm text-[var(--color-text)] no-underline">
          🏠
        </Link>
        <GameAwareLink
          href={mapHref}
          gameHref={gameHref}
          label="← Map"
          gameLabel="← Game"
          className="text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
        />
        <ReadingProgress />
      </nav>

      <div className="mt-8">
        <StoryView
          title={chapter.title}
          sections={chapter.sections}
          takeaway={takeaway}
          meta={[`Chapter ${chapter.id}`, `${minutes} min read`]}
          media={
            <>
              <ChapterVisual
                src={`/content/${chapter.visual.replace('.svg', '.png')}`}
                alt={`Illustration for “${chapter.title}”`}
              />
              <AudioPlayer src={`/content/${chapter.audio}`} />
            </>
          }
        />
      </div>

      <MarkReadOnView chapterId={missionId} />

      <nav className="mission-next" aria-label="What to do next">
        <p className="mission-next__lead">Done reading? Check what stuck.</p>
        <GameAwareLink
          href={quizHref}
          gameHref={`${quizHref}?from=game`}
          label="Test Your Understanding →"
          className="mission-btn mission-btn--primary"
        />

        <div className="mission-next__row">
          {nextMissionHref && (
            <GameAwareLink
              href={nextMissionHref}
              gameHref={`${nextMissionHref}?from=game`}
              label="Next Story →"
              className="mission-btn"
            />
          )}
          <GameAwareLink
            href={mapHref}
            gameHref={gameHref}
            label="Mission Map"
            gameLabel="Back to Game"
            className="mission-btn"
          />
        </div>

        <div className="mission-next__share">
          <ShareStory title={chapter.title} takeaway={takeaway ?? ''} url={shareUrl(missionId)} />
        </div>
      </nav>
    </main>
  );
}
