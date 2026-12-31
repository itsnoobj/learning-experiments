/** Anything with a position and size that can take part in a collision test. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Axis-aligned bounding-box overlap test.
 *
 * Returns true when the two rectangles overlap on both axes. Edges that merely
 * touch (zero-area overlap) are treated as *not* colliding, which keeps the
 * runner forgiving when the player just grazes an obstacle's edge.
 *
 * @param a first rectangle (typically the player).
 * @param b second rectangle (typically the obstacle).
 */
export function checkCollision(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Shrink a rectangle by `fraction` of its width and height on every side.
 * Used for hurtboxes smaller than the drawn sprite, so a near miss that looks
 * like a hit is forgiven (the generous last sliver).
 */
export function insetRect(rect: Rect, fraction: number): Rect {
  const dx = rect.width * fraction;
  const dy = rect.height * fraction;
  return {
    x: rect.x + dx,
    y: rect.y + dy,
    width: rect.width - 2 * dx,
    height: rect.height - 2 * dy,
  };
}
