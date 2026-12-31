import { TICK_MS, TUNING, type Tuning } from './tuning';
import { drawGuide, type GuideStyle } from './draw-guide';

/** What happened during one physics tick. */
export interface PlayerEvents {
  /** A jump started this tick (from the buffer, since input is handled outside). */
  jumped: boolean;
  landed: boolean;
  /** Downward speed at impact in px/tick; 0 when not landing. */
  landSpeed: number;
}

/**
 * The auto-running stick-figure player (the guide, "Wren").
 *
 * The player only moves vertically — the world scrolls horizontally past it.
 * Physics are a simple gravity + impulse model: {@link jump} sets an upward
 * velocity, {@link update} integrates it each frame, and the player is clamped
 * to the ground line.
 */
export class Player {
  /** Horizontal position (fixed; the world scrolls instead). */
  x: number;
  /** Vertical position of the player's top edge. */
  y: number;
  /** Vertical velocity in px/frame (negative is up). */
  vy: number;
  width: number;
  height: number;
  /** True while airborne. */
  jumping: boolean;
  /** True while standing on the ground line. */
  grounded: boolean;
  /** The y coordinate of the ground line the player rests on. */
  groundY: number;
  /** Impulse applied on jump (negative = upward). */
  jumpVelocity: number;
  /** Player-side clock in ms, advanced by {@link update}; used for input windows. */
  clockMs = 0;
  /** -1..1: positive stretches (jump), negative squashes (landing). */
  squash = 0;
  private held = false;
  private cutApplied = false;
  private jumpStartY = 0;
  private bufferedAtMs: number | null = null;
  private readonly tuning: Tuning;

  constructor(options: {
    tuning?: Tuning;
    x?: number;
    groundY: number;
    width?: number;
    height?: number;
    jumpVelocity?: number;
  }) {
    this.tuning = options.tuning ?? TUNING;
    this.width = options.width ?? 28;
    this.height = options.height ?? 56;
    this.x = options.x ?? 80;
    this.groundY = options.groundY;
    this.y = options.groundY - this.height;
    this.vy = 0;
    this.jumping = false;
    this.grounded = true;
    // Tuned so the arc reliably clears all obstacle types (spike=60px,
    // pipe=57px) even on lower/variable frame rates. Fixed-timestep loop in
    // GameCanvas guarantees this velocity always produces the same arc.
    this.jumpVelocity = options.jumpVelocity ?? -13;
  }

  /** Recompute the ground line (e.g. after a resize) and reseat if grounded. */
  setGroundY(groundY: number): void {
    this.groundY = groundY;
    if (this.grounded) {
      this.y = groundY - this.height;
    }
  }

  /**
   * Launch the player upward. Returns false (and does nothing) while airborne.
   * Use {@link press} from input handlers: it also buffers an early press.
   */
  jump(): boolean {
    if (!this.grounded) return false;
    this.vy = this.jumpVelocity;
    this.jumping = true;
    this.grounded = false;
    this.held = true;
    this.cutApplied = false;
    this.jumpStartY = this.y;
    this.bufferedAtMs = null;
    if (this.tuning.features.squashStretch) this.squash = this.tuning.squashOnJump;
    return true;
  }

  /**
   * Button or tap went down. Jumps now if grounded; otherwise remembers the
   * press so a jump fires on the first grounded tick inside the buffer window.
   * @returns true when the jump started immediately.
   */
  press(): boolean {
    this.held = true;
    if (this.jump()) return true;
    if (this.tuning.features.jumpBuffer) this.bufferedAtMs = this.clockMs;
    return false;
  }

  /** Button or tap came up. While rising this lets the jump be cut short. */
  release(): void {
    this.held = false;
  }

  /** Forget held and buffered input (call on hit, pause and reset). */
  clearInput(): void {
    this.held = false;
    this.bufferedAtMs = null;
  }

  /**
   * Advance the player one physics tick under the given gravity.
   * @param gravity downward acceleration in px/tick².
   * @param step    always 1 when driven by the fixed-timestep loop in
   *               GameCanvas. Kept as a parameter for testability.
   * @returns what happened this tick, so the caller can add sound and effects.
   */
  update(gravity: number, step = 1): PlayerEvents {
    const { features: f, ...t } = this.tuning;
    const events: PlayerEvents = { jumped: false, landed: false, landSpeed: 0 };
    this.clockMs += step * TICK_MS;

    let g = gravity;
    if (f.fastFall && this.vy > 0) {
      g *= t.fallGravityMultiplier;
    } else if (
      f.hangTime &&
      this.jumping &&
      this.held &&
      Math.abs(this.vy) < t.hangVelocityThresholdPxPerTick
    ) {
      g *= t.hangGravityMultiplier;
    }

    // Short hop: once the minimum height is reached, a released button halves
    // the remaining rise. A tap therefore still clears the tallest obstacle.
    if (f.variableJump && this.jumping && this.vy < 0 && !this.held && !this.cutApplied) {
      if (this.jumpStartY - this.y >= t.shortHopMinHeightPx) {
        this.vy *= t.jumpCutMultiplier;
        this.cutApplied = true;
      }
    }

    const impactVy = this.vy;
    this.vy += g * step;
    this.y += this.vy * step;

    const floor = this.groundY - this.height;
    if (this.y >= floor) {
      const wasAirborne = !this.grounded;
      this.y = floor;
      this.vy = 0;
      this.jumping = false;
      this.grounded = true;
      if (wasAirborne) {
        events.landed = true;
        events.landSpeed = Math.max(0, impactVy + g * step);
        if (f.squashStretch) {
          this.squash = -Math.min(
            t.squashOnLandMax,
            (events.landSpeed / Math.abs(this.jumpVelocity)) * t.squashOnLandMax,
          );
        }
        if (
          f.jumpBuffer &&
          this.bufferedAtMs !== null &&
          this.clockMs - this.bufferedAtMs <= t.jumpBufferMs
        ) {
          this.jump();
          events.jumped = true;
        }
      }
    }
    this.bufferedAtMs =
      this.bufferedAtMs !== null && this.clockMs - this.bufferedAtMs > t.jumpBufferMs
        ? null
        : this.bufferedAtMs;

    // Ease the squash back to neutral.
    if (this.squash !== 0) {
      const k = Math.min(1, t.squashRecoverPerTick * step);
      this.squash = Math.abs(this.squash) < 0.01 ? 0 : this.squash * (1 - k);
    }

    return events;
  }

  /**
   * Draw the guide in the given stroke color. See {@link drawGuide}.
   * @param distance world distance travelled, used to phase the run cycle.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    distance = 0,
    strokeColor = '#FFFFFF',
    style: GuideStyle = {},
  ): void {
    drawGuide(ctx, this, distance, strokeColor, style);
  }
}
