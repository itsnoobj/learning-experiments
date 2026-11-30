import type { ReactNode } from 'react';
import type { QuizChallenge } from '@field-guide/shared-types';
import { ScenarioChoice } from './components/ScenarioChoice';
import { SpotTheForce } from './components/SpotTheForce';
import { CardFlip } from './components/CardFlip';
import { DragMatch } from './components/DragMatch';
import { Matching } from './components/Matching';
import { BeforeAfter } from './components/BeforeAfter';

/** Challenge `type` discriminator values, taken from the shared schema. */
export type QuizChallengeType = QuizChallenge['type'];

/** Per-render context supplied by the shell. */
export interface QuizRenderContext {
  /** Called when the learner completes the challenge correctly. */
  onCorrect: () => void;
}

/** Registry entry for one challenge type. `render` receives the narrowed challenge. */
export interface QuizTypeEntry<T extends QuizChallengeType> {
  icon: string;
  label: string;
  render: (challenge: Extract<QuizChallenge, { type: T }>, ctx: QuizRenderContext) => ReactNode;
}

/**
 * One entry per challenge type. The mapped type makes this exhaustive: adding a
 * type to the schema without an entry here fails `tsc`.
 */
export const QUIZ_REGISTRY: { [T in QuizChallengeType]: QuizTypeEntry<T> } = {
  'scenario-choice': {
    icon: '🎯',
    label: 'Choose Wisely',
    render: (c, { onCorrect }) => (
      <ScenarioChoice situation={c.situation} options={c.options} onCorrect={onCorrect} />
    ),
  },
  'spot-the-force': {
    icon: '⚡',
    label: 'Spot the Force',
    render: (c, { onCorrect }) => (
      <SpotTheForce
        situation={c.situation}
        question={c.question}
        options={c.options}
        onCorrect={onCorrect}
      />
    ),
  },
  'card-flip': {
    icon: '🃏',
    label: 'Flip to Learn',
    render: (c, { onCorrect }) => <CardFlip front={c.front} back={c.back} onCorrect={onCorrect} />,
  },
  'drag-match': {
    icon: '🔀',
    label: 'Put in Order',
    render: (c, { onCorrect }) => (
      <DragMatch
        instruction={c.instruction}
        items={c.items}
        correctOrder={c.correctOrder}
        onCorrect={onCorrect}
      />
    ),
  },
  matching: {
    icon: '🔗',
    label: 'Match the Pairs',
    render: (c, { onCorrect }) => (
      <Matching instruction={c.instruction} pairs={c.pairs} onCorrect={onCorrect} />
    ),
  },
  'before-after': {
    icon: '⚖',
    label: 'Who Got It Right?',
    render: (c, { onCorrect }) => (
      <BeforeAfter
        context={c.context}
        scenarioA={c.scenarioA}
        scenarioB={c.scenarioB}
        correctScenario={c.correctScenario}
        explanation={c.explanation}
        onCorrect={onCorrect}
      />
    ),
  },
};

/** Icon and label for a challenge, or `null` for an unknown type (e.g. bad content). */
export function getChallengeMeta(challenge: QuizChallenge) {
  const entry = (QUIZ_REGISTRY as Partial<Record<string, { icon: string; label: string }>>)[
    challenge.type
  ];
  return entry ?? null;
}

/** Renders a challenge via its registry entry. Unknown types render nothing. */
export function renderChallenge(challenge: QuizChallenge, ctx: QuizRenderContext): ReactNode {
  // TS cannot correlate `challenge.type` with the matching entry's `render`; the cast is safe
  // because the registry is keyed by the same discriminator.
  const entry = (QUIZ_REGISTRY as Partial<Record<string, QuizTypeEntry<QuizChallengeType>>>)[
    challenge.type
  ];
  return entry ? entry.render(challenge, ctx) : null;
}
