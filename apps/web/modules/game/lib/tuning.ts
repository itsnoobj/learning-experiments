/**
 * Every game-feel number in one place. Units are in the name. Each pattern has
 * an on/off switch under `features` so it can be compared by switching it off.
 * Starting values come from https://secondnature.sunilpai.dev/ (SKILL.md).
 *
 * Physics units: px per fixed tick (one tick = TICK_MS) unless the name says ms.
 */

/** Length of one fixed physics tick (the loop is tuned for 60 fps). */
export const TICK_MS = 1000 / 60;

export interface Tuning {
  features: {
    jumpBuffer: boolean;
    variableJump: boolean;
    fastFall: boolean;
    hangTime: boolean;
    smallHurtbox: boolean;
    safeOpening: boolean;
    rhythmLayout: boolean;
    squashStretch: boolean;
    landingDust: boolean;
    hitStop: boolean;
    screenShake: boolean;
    hitFlash: boolean;
    sfxVariation: boolean;
    streakPitch: boolean;
    vibration: boolean;
  };

  // Movement and input
  /** A press this long before landing still jumps on the first grounded tick. */
  jumpBufferMs: number;
  /** After the jump has risen this far, letting go cuts the rise short. */
  shortHopMinHeightPx: number;
  /** vy is multiplied by this when the button is released while rising. */
  jumpCutMultiplier: number;
  /** Gravity multiplier while falling (fall is faster than rise). */
  fallGravityMultiplier: number;
  /** Below this |vy| near the apex, gravity is reduced (hang time). */
  hangVelocityThresholdPxPerTick: number;
  hangGravityMultiplier: number;

  // Fairness
  /** Player hurtbox is the drawn box shrunk by this fraction per side. */
  playerHurtboxInsetFraction: number;
  /** Obstacle hurtbox shrink per side (the generous last sliver). */
  obstacleHurtboxInsetFraction: number;
  /** The first N obstacles of every run are single and spaced out. */
  openingObstacleCount: number;
  /** Distance in px before the first obstacle spawns in a run. */
  openingFirstSpawnPx: number;
  /** Repeating spacing multipliers so the layout has a beat. */
  rhythmBeats: number[];

  // Impact
  hitStopMs: number;
  /** Total length of the freeze, shake and flash before the hit screen opens. */
  hitSequenceMs: number;
  traumaOnHit: number;
  traumaDecayPerSecond: number;
  maxShakePx: number;
  hitFlashMs: number;

  // Animation
  squashOnJump: number;
  squashOnLandMax: number;
  squashRecoverPerTick: number;
  dustParticlesPerLanding: number;

  // Sound
  /** +/- fraction applied to each sound's pitch. */
  sfxPitchVariation: number;
  /** Semitones added per cleared obstacle in a streak. */
  streakSemitonesPerStep: number;
  streakMaxSteps: number;
  vibrationHitMs: number;

  // World
  /** Distance in px that one world (biome) lasts. */
  biomeLengthPx: number;
  /** Crossfade length between worlds in px. */
  biomeBlendPx: number;
}

export const TUNING: Tuning = {
  features: {
    jumpBuffer: true,
    variableJump: true,
    fastFall: true,
    hangTime: true,
    smallHurtbox: true,
    safeOpening: true,
    rhythmLayout: true,
    squashStretch: true,
    landingDust: true,
    hitStop: true,
    screenShake: true,
    hitFlash: true,
    sfxVariation: true,
    streakPitch: true,
    vibration: true,
  },

  jumpBufferMs: 110,
  // Tap on a phone lasts ~80 ms. This floor keeps even a tap above the tallest
  // obstacle (spike 60 px) with margin.
  shortHopMinHeightPx: 80,
  jumpCutMultiplier: 0.45,
  fallGravityMultiplier: 1.5,
  // Faster fall shortens the arc; the longer hang at the top gives that reach
  // back. feel.test.ts checks every obstacle pair is still clearable.
  hangVelocityThresholdPxPerTick: 2.4,
  hangGravityMultiplier: 0.4,

  playerHurtboxInsetFraction: 0.12,
  obstacleHurtboxInsetFraction: 0.08,
  openingObstacleCount: 3,
  openingFirstSpawnPx: 700,
  rhythmBeats: [1, 1, 0.85, 1.3],

  hitStopMs: 80,
  hitSequenceMs: 380,
  traumaOnHit: 0.75,
  traumaDecayPerSecond: 1.6,
  maxShakePx: 14,
  hitFlashMs: 140,

  squashOnJump: 0.55,
  squashOnLandMax: 0.9,
  squashRecoverPerTick: 0.16,
  dustParticlesPerLanding: 6,

  sfxPitchVariation: 0.08,
  streakSemitonesPerStep: 1,
  streakMaxSteps: 12,
  vibrationHitMs: 30,

  biomeLengthPx: 1800,
  biomeBlendPx: 300,
};
