import { TUNING, type Tuning } from './tuning';

/** One short-lived dot used for dust and impact bursts. */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Remaining life in ms. */
  lifeMs: number;
  maxLifeMs: number;
  radius: number;
}

/**
 * Screen effects for the runner: dust, trauma-based shake, hit flash and the
 * hit-stop freeze. All of them scale with `scale` (0..1). At 0 every method is
 * a no-op, which is what "Reduce effects" and prefers-reduced-motion do.
 *
 * Pure state plus a draw helper, so the numbers can be unit tested.
 */
export class Effects {
  /** 0 turns every effect off, 1 is full strength. */
  scale = 1;
  /** 0..1. Shake offset grows with trauma squared. */
  trauma = 0;
  flashMs = 0;
  hitStopMs = 0;
  particles: Particle[] = [];

  constructor(
    private readonly tuning: Tuning = TUNING,
    private readonly rng: () => number = Math.random,
  ) {}

  /** True when anything should animate. */
  get enabled(): boolean {
    return this.scale > 0;
  }

  addTrauma(amount: number): void {
    if (!this.enabled || !this.tuning.features.screenShake) return;
    this.trauma = Math.min(1, this.trauma + amount * this.scale);
  }

  startHitStop(ms = this.tuning.hitStopMs): void {
    if (!this.enabled || !this.tuning.features.hitStop) return;
    this.hitStopMs = ms;
  }

  startFlash(ms = this.tuning.hitFlashMs): void {
    if (!this.enabled || !this.tuning.features.hitFlash) return;
    this.flashMs = ms;
  }

  /** A few dust dots kicked up behind the feet. `strength` is 0..1. */
  dust(x: number, y: number, strength = 1): void {
    if (!this.enabled || !this.tuning.features.landingDust) return;
    const count = Math.max(1, Math.round(this.tuning.dustParticlesPerLanding * strength));
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (this.rng() - 0.65) * 2.2,
        vy: -this.rng() * 1.6 - 0.3,
        lifeMs: 320,
        maxLifeMs: 320,
        radius: 1.5 + this.rng() * 2,
      });
    }
  }

  /** A burst thrown away from the impact (negative dirX = to the left). */
  burst(x: number, y: number, dirX: number, count = 14): void {
    if (!this.enabled) return;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: dirX * (1 + this.rng() * 4),
        vy: -this.rng() * 5 - 0.5,
        lifeMs: 420,
        maxLifeMs: 420,
        radius: 1.5 + this.rng() * 2.5,
      });
    }
  }

  /** Advance every timer by real elapsed milliseconds. */
  update(dtMs: number): void {
    const dtTicks = dtMs / (1000 / 60);
    this.trauma = Math.max(0, this.trauma - (this.tuning.traumaDecayPerSecond * dtMs) / 1000);
    this.flashMs = Math.max(0, this.flashMs - dtMs);
    this.hitStopMs = Math.max(0, this.hitStopMs - dtMs);
    for (const p of this.particles) {
      p.x += p.vx * dtTicks;
      p.y += p.vy * dtTicks;
      p.vy += 0.12 * dtTicks;
      p.lifeMs -= dtMs;
    }
    this.particles = this.particles.filter((p) => p.lifeMs > 0);
  }

  /** Camera offset in px for this frame. Zero when there is no trauma. */
  shakeOffset(): { x: number; y: number } {
    if (this.trauma <= 0) return { x: 0, y: 0 };
    const amount = this.trauma * this.trauma * this.tuning.maxShakePx;
    return { x: (this.rng() * 2 - 1) * amount, y: (this.rng() * 2 - 1) * amount };
  }

  /** 0..1 white overlay strength for the hit flash. */
  flashAlpha(): number {
    return this.flashMs <= 0 ? 0 : (this.flashMs / this.tuning.hitFlashMs) * 0.55;
  }

  draw(ctx: CanvasRenderingContext2D, color: string): void {
    if (this.particles.length === 0) return;
    ctx.save();
    ctx.fillStyle = color;
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.lifeMs / p.maxLifeMs) * 0.7;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
