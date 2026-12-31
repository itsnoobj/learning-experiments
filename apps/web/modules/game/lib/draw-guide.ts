import type { Player } from './player';

/** Visual-only inputs for drawing the guide. None of these touch physics. */
export interface GuideStyle {
  /** Wall-clock ms, drives blinking, breathing and scarf flutter. */
  timeMs?: number;
  /** 0..1 effects strength. 0 draws a still figure (reduce effects). */
  fx?: number;
  /** Horizontal distance in px to the next obstacle ahead; eyes look at it. */
  lookDx?: number;
  /** True on the start screen: breathing, no running cycle. */
  idle?: boolean;
  scarfColor?: string;
}

const BLINK_EVERY_MS = 3600;
const BLINK_LENGTH_MS = 130;
const SCARF_SEGMENTS = 5;
const SCARF_SEGMENT_PX = 6;

/**
 * Draw the guide, "Wren": a stick figure with a gold scarf and eyes.
 *
 * - squash and stretch from `player.squash` (stretch on jump, squash on land)
 * - idle life: slow breathing and a blink every few seconds
 * - eyes look toward the next obstacle
 * - scarf follows the motion with a lag (follow-through)
 *
 * The collision box is never changed; the figure is drawn 18% larger than it.
 */
export function drawGuide(
  ctx: CanvasRenderingContext2D,
  player: Player,
  distance: number,
  strokeColor: string,
  style: GuideStyle = {},
): void {
  const { timeMs = 0, fx = 1, lookDx, idle = false, scarfColor = '#DAA520' } = style;
  const width = player.width;
  const cx = player.x + width / 2;
  const top = player.y;
  const headRadius = width / 2;
  const headCenterY = top + headRadius;
  const bodyTop = top + width;
  const bodyBottom = top + player.height - width * 0.6;

  const squash = player.squash * fx;
  const breath = idle && player.grounded ? Math.sin(timeMs / 650) * 0.018 * fx : 0;
  const scaleX = 1.18 * (1 - 0.22 * squash);
  const scaleY = 1.18 * (1 + 0.3 * squash + breath);

  ctx.save();
  // Anchor at the feet so squash and stretch never sink below the ground line.
  const feetX = cx;
  const feetY = top + player.height;
  ctx.translate(feetX, feetY);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-feetX, -feetY);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Scarf, drawn first so the body overlaps its root.
  ctx.save();
  ctx.strokeStyle = scarfColor;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  let sx = cx;
  let sy = bodyTop + 3;
  ctx.moveTo(sx, sy);
  for (let i = 1; i <= SCARF_SEGMENTS; i++) {
    const flutter = Math.sin(timeMs / 110 + i * 0.9) * 1.6 * i * 0.35 * fx;
    // Moving up drags the scarf down and the other way round.
    const drag = -player.vy * 0.9 * (i / SCARF_SEGMENTS) * fx;
    sx -= SCARF_SEGMENT_PX;
    sy = bodyTop + 3 + flutter + drag * (i / 2);
    ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.restore();

  // Head
  ctx.beginPath();
  ctx.arc(cx, headCenterY, headRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Eyes: look toward the next obstacle; blink every few seconds.
  const blinking = fx > 0 && timeMs % BLINK_EVERY_MS < BLINK_LENGTH_MS;
  const look = lookDx === undefined ? 1.2 : Math.max(0, Math.min(1.8, lookDx / 160));
  const eyeY = headCenterY - headRadius * 0.1;
  ctx.fillStyle = strokeColor;
  for (const dx of [-0.32, 0.38]) {
    const ex = cx + headRadius * dx + look;
    if (blinking) {
      ctx.beginPath();
      ctx.moveTo(ex - 1.8, eyeY);
      ctx.lineTo(ex + 1.8, eyeY);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.lineWidth = 3;
    } else {
      ctx.beginPath();
      ctx.arc(ex, eyeY, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Body
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop);
  ctx.lineTo(cx, bodyBottom);
  ctx.stroke();

  // Arms swing opposite the legs; raised while airborne.
  const armY = bodyTop + (bodyBottom - bodyTop) * 0.35;
  const armSpread = width * 0.55;
  const phase = player.grounded && !idle ? Math.sin(distance / 12) : 0;
  const armLift = player.grounded ? 0 : -width * 0.25;
  ctx.beginPath();
  ctx.moveTo(cx, armY);
  ctx.lineTo(cx + armSpread, armY + width * (0.3 + 0.12 * phase) + armLift);
  ctx.moveTo(cx, armY);
  ctx.lineTo(cx - armSpread, armY + width * (0.4 - 0.12 * phase) + armLift);
  ctx.stroke();

  // Legs: alternating V while running, tucked together while airborne.
  const legLength = top + player.height - bodyBottom;
  const legSpread = width * 0.5 * (0.6 + 0.4 * phase);
  const legSpreadBack = width * 0.5 * (0.6 - 0.4 * phase);
  ctx.beginPath();
  ctx.moveTo(cx, bodyBottom);
  ctx.lineTo(cx + legSpread, bodyBottom + legLength);
  ctx.moveTo(cx, bodyBottom);
  ctx.lineTo(cx - legSpreadBack, bodyBottom + legLength);
  ctx.stroke();

  ctx.restore();
}
