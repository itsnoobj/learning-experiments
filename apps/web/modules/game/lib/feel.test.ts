import { describe, it, expect } from 'vitest';
import { Player } from './player';
import { Obstacle, OBSTACLE_TYPES, spawnObstacle, nextSpacing } from './obstacle';
import { checkCollision, insetRect } from './collision';
import { Effects } from './effects';
import { TUNING, TICK_MS, type Tuning } from './tuning';
import { comboAllowed, pickObstacleType, rhythmBeat } from './layout';
import { BIOMES, biomeIndexAt, biomeTintAt } from './biomes';
import { streakPitchFactor, varyPitch } from './sfx';

const GRAVITY = 0.6;
const GROUND_Y = 300;

const ALL_OFF: Tuning = {
  ...TUNING,
  features: Object.fromEntries(
    Object.keys(TUNING.features).map((k) => [k, false]),
  ) as Tuning['features'],
};

function ticksFor(ms: number): number {
  return Math.ceil(ms / TICK_MS);
}

function newPlayer(tuning = TUNING) {
  return new Player({ groundY: GROUND_Y, tuning });
}

/** Run until the player lands. Returns the apex height above standing. */
function apexOf(player: Player, releaseAfterTicks?: number): number {
  const standingY = player.y;
  let minY = player.y;
  for (let i = 0; i < 300; i++) {
    if (releaseAfterTicks !== undefined && i === releaseAfterTicks) player.release();
    player.update(GRAVITY);
    minY = Math.min(minY, player.y);
    if (player.grounded) break;
  }
  return standingY - minY;
}

describe('jump buffer', () => {
  /** Put the player in the air with `ticksLeft` ticks before landing. */
  function airborneNearLanding() {
    const p = newPlayer();
    p.press();
    p.release();
    let guard = 0;
    // Fly until falling and close to the ground.
    while (guard++ < 300 && !(p.vy > 0 && p.y > GROUND_Y - p.height - 12)) p.update(GRAVITY);
    return p;
  }

  it('a press just before landing jumps on landing', () => {
    const p = airborneNearLanding();
    expect(p.press()).toBe(false); // airborne: buffered, not jumped
    let jumped = false;
    for (let i = 0; i < ticksFor(TUNING.jumpBufferMs); i++) {
      jumped ||= p.update(GRAVITY).jumped;
      if (jumped) break;
    }
    expect(jumped).toBe(true);
    expect(p.grounded).toBe(false);
  });

  it('a press too early is forgotten', () => {
    const p = newPlayer();
    p.press();
    p.release();
    p.update(GRAVITY);
    expect(p.press()).toBe(false); // right after take-off: far from landing
    let jumped = false;
    for (let i = 0; i < 300; i++) jumped ||= p.update(GRAVITY).jumped;
    expect(jumped).toBe(false);
  });

  it('clearInput drops a buffered press (no jump after a hit)', () => {
    const p = airborneNearLanding();
    p.press();
    p.clearInput();
    let jumped = false;
    for (let i = 0; i < 60; i++) jumped ||= p.update(GRAVITY).jumped;
    expect(jumped).toBe(false);
  });

  it('is off when the feature is off', () => {
    const p = newPlayer(ALL_OFF);
    p.press();
    expect(p.press()).toBe(false);
    let jumped = false;
    for (let i = 0; i < 300; i++) jumped ||= p.update(GRAVITY).jumped;
    expect(jumped).toBe(false);
  });
});

describe('variable jump height', () => {
  it('a tap is shorter than a hold but still clears the tallest obstacle', () => {
    const hold = newPlayer();
    hold.press();
    const holdApex = apexOf(hold);
    const tap = newPlayer();
    tap.press();
    const tapApex = apexOf(tap, 1);
    expect(tapApex).toBeLessThan(holdApex);
    expect(tapApex).toBeGreaterThanOrEqual(TUNING.shortHopMinHeightPx);
    expect(tapApex).toBeGreaterThan(60 + 10); // spike is 60 px
  });

  it('landing reports speed and squashes; take-off stretches', () => {
    const p = newPlayer();
    p.press();
    expect(p.squash).toBeGreaterThan(0);
    let landed = 0;
    for (let i = 0; i < 300 && !landed; i++) {
      const ev = p.update(GRAVITY);
      if (ev.landed) landed = ev.landSpeed;
    }
    expect(landed).toBeGreaterThan(0);
    expect(p.squash).toBeLessThan(0);
    for (let i = 0; i < 120; i++) p.update(GRAVITY);
    expect(p.squash).toBe(0);
  });
});

describe('every obstacle pair can be cleared with one jump', () => {
  // Worst case from GameCanvas: tight combo gap 60-90 px, base speed 6 up to 11.
  const types = OBSTACLE_TYPES;
  const rngFor = (type: (typeof types)[number]) => () => types.indexOf(type) / types.length + 0.01;

  function clearable(
    tuning: Tuning,
    a: (typeof types)[number],
    b: (typeof types)[number],
    gap: number,
    speed: number,
  ) {
    for (let press = 0; press < 90; press++) {
      const p = newPlayer(tuning);
      const first = spawnObstacle({ groundY: GROUND_Y, spawnX: 700, rng: rngFor(a) }, ['1'], 0);
      const second = spawnObstacle(
        { groundY: GROUND_Y, spawnX: first.x + first.width + gap, rng: rngFor(b) },
        ['1'],
        1,
      );
      const obstacles: Obstacle[] = [first, second];
      let hit = false;
      for (let t = 0; t < 400 && !hit; t++) {
        if (t === press) p.press();
        p.update(GRAVITY);
        for (const o of obstacles) {
          o.update(speed);
          if (checkCollision(p, o)) hit = true;
        }
      }
      if (!hit) return true;
    }
    return false;
  }

  it('is no worse than the old physics for any pair, at both speeds', () => {
    const failures: string[] = [];
    for (const speed of [6, 11]) {
      for (const gap of [60, 90]) {
        for (const a of types) {
          for (const b of types) {
            const before = clearable(ALL_OFF, a, b, gap, speed);
            const after = clearable(TUNING, a, b, gap, speed);
            if (before && !after) failures.push(`${a}+${b} gap ${gap} speed ${speed}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });
});

describe('hurtboxes', () => {
  it('insetRect shrinks every side by the fraction', () => {
    expect(insetRect({ x: 0, y: 0, width: 100, height: 50 }, 0.1)).toEqual({
      x: 10,
      y: 5,
      width: 80,
      height: 40,
    });
  });

  it('a graze that overlaps the drawn boxes is forgiven', () => {
    const player = { x: 80, y: 244, width: 28, height: 56 };
    const spike = { x: 80 + 28 - 1, y: 240, width: 15, height: 60 };
    expect(checkCollision(player, spike)).toBe(true);
    expect(
      checkCollision(
        insetRect(player, TUNING.playerHurtboxInsetFraction),
        insetRect(spike, TUNING.obstacleHurtboxInsetFraction),
      ),
    ).toBe(false);
  });
});

describe('layout', () => {
  it('the first obstacles are block, crate, pipe and have no combos', () => {
    const rng = () => 0.99;
    expect([0, 1, 2].map((i) => pickObstacleType(i, rng, OBSTACLE_TYPES))).toEqual([
      'block',
      'crate',
      'pipe',
    ]);
    expect(comboAllowed(2)).toBe(false);
    expect(comboAllowed(3)).toBe(true);
    expect(pickObstacleType(3, () => 0, OBSTACLE_TYPES)).toBe(OBSTACLE_TYPES[0]);
  });

  it('rhythm repeats and keeps spacing at or above the minimum', () => {
    const beats = TUNING.rhythmBeats;
    expect(rhythmBeat(0)).toBe(beats[0]);
    expect(rhythmBeat(beats.length)).toBe(beats[0]);
    for (const b of beats) expect(nextSpacing(1, () => 0, b)).toBeGreaterThanOrEqual(260);
    expect(rhythmBeat(0, ALL_OFF)).toBeUndefined();
  });
});

describe('Effects', () => {
  it('does nothing at scale 0', () => {
    const fx = new Effects(TUNING, () => 0.5);
    fx.scale = 0;
    fx.addTrauma(1);
    fx.startHitStop();
    fx.startFlash();
    fx.dust(0, 0);
    fx.burst(0, 0, -1);
    expect(fx.trauma).toBe(0);
    expect(fx.hitStopMs).toBe(0);
    expect(fx.flashAlpha()).toBe(0);
    expect(fx.particles).toHaveLength(0);
    expect(fx.shakeOffset()).toEqual({ x: 0, y: 0 });
  });

  it('shake stays within the maximum and decays to zero', () => {
    const fx = new Effects(TUNING, () => 1);
    fx.addTrauma(1);
    const o = fx.shakeOffset();
    expect(Math.abs(o.x)).toBeLessThanOrEqual(TUNING.maxShakePx);
    for (let i = 0; i < 100; i++) fx.update(50);
    expect(fx.trauma).toBe(0);
    expect(fx.shakeOffset()).toEqual({ x: 0, y: 0 });
  });

  it('flash fades and particles expire', () => {
    const fx = new Effects(TUNING, () => 0.5);
    fx.startFlash();
    fx.burst(0, 0, -1, 5);
    expect(fx.flashAlpha()).toBeGreaterThan(0);
    expect(fx.particles).toHaveLength(5);
    fx.update(1000);
    expect(fx.flashAlpha()).toBe(0);
    expect(fx.particles).toHaveLength(0);
  });
});

describe('worlds and sound', () => {
  it('cycles through the biomes and ends each world at the next accent', () => {
    expect(BIOMES.length).toBeGreaterThan(1);
    expect(biomeIndexAt(0)).toBe(0);
    expect(biomeIndexAt(TUNING.biomeLengthPx)).toBe(1);
    expect(biomeIndexAt(TUNING.biomeLengthPx * BIOMES.length)).toBe(0);
    const start = biomeTintAt(10);
    const hex = BIOMES[0].accent;
    const n = parseInt(hex.slice(1), 16);
    expect(start).toEqual([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  });

  it('streak pitch rises per step and is capped; variation stays inside its band', () => {
    expect(streakPitchFactor(1)).toBe(1);
    expect(streakPitchFactor(2)).toBeGreaterThan(1);
    expect(streakPitchFactor(500)).toBe(streakPitchFactor(TUNING.streakMaxSteps + 1));
    expect(streakPitchFactor(5, ALL_OFF)).toBe(1);
    expect(varyPitch(100, () => 1)).toBeCloseTo(100 * (1 + TUNING.sfxPitchVariation));
    expect(varyPitch(100, () => 0.5)).toBeCloseTo(100);
    expect(varyPitch(100, () => 1, ALL_OFF)).toBe(100);
  });
});
