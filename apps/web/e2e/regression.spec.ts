import { test, expect, type Page } from '@playwright/test';
import {
  available,
  firstUnavailableMissionId,
  loadChapter,
  loadQuiz,
  lockedWorlds,
  unlockedWorlds,
  type Quiz,
} from './hierarchy';

/**
 * End-to-end regression suite for the "Field Guide to Being Human" app.
 *
 * Covers navigation/locking, the chapter reader, the quiz flow (including the
 * matching challenge), the result screen, the canvas game, audio rendering, and
 * cross-navigation. The app is served by a Next.js dev server already running
 * on http://localhost:3000.
 *
 * Content facts (world/region/mission titles, counts, ids, quiz answers) are
 * read from content/hierarchy.json, content/available.json and the chapter and
 * quiz json via ./hierarchy, so content changes do not require editing this
 * file. Only UI labels ("Next →", "The Situation", ...) are hardcoded.
 */

/** The first mission of the first authored region, e.g. mission 1 in World 0 / Region A. */
const WORLD = unlockedWorlds[0];
const REGION = WORLD.regions[0];
const MISSION = REGION.missions[0];
const MISSION_PATH = `/worlds/${WORLD.id}/region/${REGION.id}/mission/${MISSION}`;

const chapter = loadChapter(MISSION);
const quiz = loadQuiz(MISSION);
const first = quiz.challenges[0];
const FIRST_SITUATION = (first as { situation?: string }).situation ?? '';
const CORRECT_FIRST = first.options?.find((o) => o.correct)?.text ?? '';
const WRONG_FIRST = first.options?.find((o) => !o.correct)?.text ?? '';

// Long copy can wrap or be typed in; match on its opening words.
const lead = (text: string) => text.slice(0, 40);

/** Another authored chapter, used for the game back-link and audio tests. */
const OTHER_CHAPTER = [...available].filter((id) => id !== MISSION).at(-1)!;

/**
 * Drive a quiz to completion by answering every challenge correctly, using the
 * answers recorded in its quiz json. Leaves the browser navigating to the result page.
 */
async function completeQuiz(page: Page, q: Quiz): Promise<void> {
  for (const c of q.challenges) {
    switch (c.type) {
      case 'scenario-choice':
      case 'spot-the-force': {
        const right = c.options!.find((o) => o.correct)!;
        await page.getByRole('button', { name: right.text }).click();
        await page.getByRole('button', { name: 'Next →' }).click();
        break;
      }
      case 'card-flip':
        // Flip the card, then acknowledge.
        await page.getByRole('button', { name: 'Flip card' }).click();
        await page.getByRole('button', { name: /Got it/ }).click();
        break;
      case 'matching':
        // Tap each concept, then its description.
        for (const { left, right } of c.pairs!) {
          await page.getByRole('button', { name: left }).click();
          await page.getByRole('button', { name: right }).click();
        }
        await page.getByRole('button', { name: 'Next →' }).click();
        break;
      case 'before-after': {
        const label = (c.correctScenario === 'A' ? c.scenarioA : c.scenarioB)!.label;
        await page.getByRole('button', { name: label }).click();
        await page.getByRole('button', { name: 'Next →' }).click();
        break;
      }
      default:
        throw new Error(`e2e quiz driver has no handler for challenge type "${c.type}"`);
    }
  }
}

test.describe('1. Navigation & Locking', () => {
  test('landing page loads with Map and Game CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Explore the Map/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Play the Game/ })).toBeVisible();
  });

  test('worlds page: authored worlds clickable, the rest coming soon', async ({ page }) => {
    await page.goto('/worlds');

    // Unlocked worlds are interactive (role=button).
    for (const world of unlockedWorlds) {
      await expect(page.getByRole('button', { name: new RegExp(world.worldName) })).toBeVisible();
    }

    // Worlds with no authored regions: role=img with "coming soon".
    await expect(page.getByRole('img', { name: /coming soon/ })).toHaveCount(lockedWorlds.length);
  });

  test('clicking a locked world does not navigate', async ({ page }) => {
    test.skip(lockedWorlds.length === 0, 'every world has authored regions');
    await page.goto('/worlds');
    const lockedWorld = page.getByRole('img', {
      name: new RegExp(`${lockedWorlds[0].worldName} — coming soon`),
    });
    await expect(lockedWorld).toBeVisible();
    await lockedWorld.click({ force: true });
    await page.waitForTimeout(500);
    expect(new URL(page.url()).pathname).toBe('/worlds');
  });

  test('first world shows all its regions unlocked', async ({ page }) => {
    await page.goto(`/worlds/${WORLD.id}`);
    // Every region is authored/unlocked → one region button each, none locked.
    await expect(page.getByRole('button', { name: /missions complete/ })).toHaveCount(
      WORLD.regions.length,
    );
    await expect(page.getByRole('img', { name: /coming soon/ })).toHaveCount(0);
  });

  test('first region shows its missions clickable', async ({ page }) => {
    await page.goto(`/worlds/${WORLD.id}/region/${REGION.id}`);
    // One unlocked mission node per mission (role=button, "... (chapter N)"), none locked.
    await expect(page.getByRole('button', { name: /chapter \d+/ })).toHaveCount(
      REGION.missions.length,
    );
    await expect(page.getByRole('img', { name: /coming soon/ })).toHaveCount(0);
  });

  test('direct URL of an unauthored chapter shows a locked "coming soon" page (not a 404)', async ({
    page,
  }) => {
    test.skip(firstUnavailableMissionId === undefined, 'every hierarchy mission is authored');
    await page.goto(`/chapter/${firstUnavailableMissionId}`);
    await expect(page.getByText('🔒')).toBeVisible();
    await expect(page.getByText(/being written/)).toBeVisible();
  });
});

test.describe('2. Chapter Page', () => {
  test('short link /1 opens mission 61 (reel link)', async ({ page }) => {
    await page.goto('/1');
    await page.waitForURL(/\/mission\/61$/);
  });

  test('first chapter renders title, illustration, audio, sections and links', async ({ page }) => {
    await page.goto(`/chapter/${MISSION}`);

    await expect(page.getByRole('heading', { name: chapter.title })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Chapter illustration' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();

    // Expanded sections render as headings.
    for (const header of ['The Situation', 'The Story', 'The Principle']) {
      await expect(page.getByRole('heading', { name: header, exact: true })).toBeVisible();
    }
    // Collapsible sections render their labels.
    await expect(page.getByText('The Contrast', { exact: true })).toBeVisible();
    await expect(page.getByText('The Move', { exact: true })).toBeVisible();

    // Quiz link points to the hierarchical quiz route for mission 1.
    const quizLink = page.getByRole('link', { name: /Test Your Understanding/ });
    await expect(quizLink).toHaveAttribute('href', `${MISSION_PATH}/quiz`);

    // Back link to the region map.
    await expect(page.getByRole('link', { name: '← Map' })).toBeVisible();
  });

  test('audio Play button toggles to Pause on click', async ({ page }) => {
    await page.goto(`/chapter/${MISSION}`);
    const playBtn = page.getByRole('button', { name: 'Play' });
    await expect(playBtn).toBeVisible();
    await playBtn.click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  });
});

test.describe('3. Quiz Flow', () => {
  test('first challenge is a scenario-choice with situation text', async ({ page }) => {
    expect(first.type).toBe('scenario-choice');
    await page.goto(`/quiz/${MISSION}`);
    await expect(page.getByText(lead(FIRST_SITUATION))).toBeVisible();
    await expect(page.getByRole('button', { name: CORRECT_FIRST })).toBeVisible();
  });

  test('selecting the wrong answer shows feedback and does not advance', async ({ page }) => {
    await page.goto(`/quiz/${MISSION}`);
    await page.getByRole('button', { name: WRONG_FIRST }).click();
    // Feedback panel (role=status) appears...
    await expect(page.getByRole('status').filter({ hasText: /Not quite/ })).toBeVisible();
    // ...and the challenge is not solved (no Next button yet).
    await expect(page.getByRole('button', { name: 'Next →' })).toHaveCount(0);
  });

  test('selecting the correct answer reveals a Next button', async ({ page }) => {
    await page.goto(`/quiz/${MISSION}`);
    await page.getByRole('button', { name: CORRECT_FIRST }).click();
    await expect(page.getByRole('button', { name: 'Next →' })).toBeVisible();
  });

  test('completing all challenges navigates to the result page', async ({ page }) => {
    await page.goto(`/quiz/${MISSION}`);
    await completeQuiz(page, quiz);
    await page.waitForURL(/\/result/);
    expect(page.url()).toContain(`/mission/${MISSION}/result`);
  });
});

test.describe('4. Result Page', () => {
  test('result page shows principle, reflection and a continue CTA', async ({ page }) => {
    await page.goto(`${MISSION_PATH}/result?score=${quiz.challenges.length}`);
    await expect(page.getByText(lead(quiz.principle.text))).toBeVisible();
    await expect(page.getByText(lead(quiz.reflection))).toBeVisible();
    await expect(page.getByRole('button', { name: /Back to Map/ })).toBeVisible();
  });
});

test.describe('5. Game Flow', () => {
  test('/game loads a start screen', async ({ page }) => {
    await page.goto('/game');
    await expect(page.getByText('Tap to Run')).toBeVisible();
  });

  test('pressing Space starts the run (start screen disappears, HUD appears)', async ({ page }) => {
    await page.goto('/game');
    await expect(page.getByText('Tap to Run')).toBeVisible();
    await page.locator('body').click();
    await page.keyboard.press('Space');
    await expect(page.getByText('Tap to Run')).toHaveCount(0);
    await expect(page.getByRole('status', { name: /Score:/ })).toBeVisible();
  });

  test('a chapter opened with ?from=game shows a "← Game" back link (not "← Map")', async ({
    page,
  }) => {
    await page.goto(`/chapter/${OTHER_CHAPTER}?from=game`);
    await expect(page.getByRole('link', { name: '← Game' })).toBeVisible();
    await expect(page.getByRole('link', { name: '← Map' })).toHaveCount(0);
  });
});

test.describe('6. Audio Graceful Degradation', () => {
  test('an authored chapter renders the audio player (MP3 exists)', async ({ page }) => {
    await page.goto(`/chapter/${OTHER_CHAPTER}`);
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  });
});

test.describe('7. Cross-navigation', () => {
  test('chapter quiz link navigates to the quiz', async ({ page }) => {
    await page.goto(`/chapter/${MISSION}`);
    await page.getByRole('link', { name: /Test Your Understanding/ }).click();
    await page.waitForURL(new RegExp(`mission/${MISSION}/quiz`));
    await expect(page.getByText(lead(FIRST_SITUATION))).toBeVisible();
  });

  test('quiz completion surfaces the correct principle on the result page', async ({ page }) => {
    await page.goto(`/quiz/${MISSION}`);
    await completeQuiz(page, quiz);
    await page.waitForURL(/\/result/);
    await expect(page.getByText(lead(quiz.principle.text))).toBeVisible();
  });

  test('chapter "← Map" back link returns to the region map', async ({ page }) => {
    await page.goto(`/chapter/${MISSION}`);
    await page.getByRole('link', { name: '← Map' }).click();
    await page.waitForURL(new RegExp(`/worlds/${WORLD.id}/region/${REGION.id}`));
    await expect(page.getByRole('heading', { name: REGION.title })).toBeVisible();
  });

  test('game chapter "← Game" back link returns to the game', async ({ page }) => {
    await page.goto(`/chapter/${OTHER_CHAPTER}?from=game`);
    await page.getByRole('link', { name: '← Game' }).click();
    await page.waitForURL(/\/game/);
  });
});
