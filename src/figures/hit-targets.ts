/**
 * Hit targets for marks on a square chart that never overlap (WCAG 2.2 target size, 2.5.8).
 *
 * Each mark gets an invisible square button. Marks can sit closer together than a
 * finger, so the buttons are nudged apart just enough that no two squares overlap,
 * then each is sized to the room it has: at least `min` px and at most `max` px.
 * The drawn marks never move; only the invisible buttons do, by a few pixels at most.
 */
export interface TargetPoint {
  /** Position in percent of the plot's width (0–100). */
  x: number;
  /** Position in percent of the plot's height (0–100). */
  y: number;
}

export interface HitTarget extends TargetPoint {
  /** Side of the square button in px. */
  size: number;
}

/**
 * Spread targets on a square plot `plotPx` wide. Two squares of side `min` don't
 * overlap when their centers are at least `min` apart on one axis, so pairs closer
 * than that on both axes are pushed apart along the axis where they're already
 * further apart.
 */
export function spreadTargets(points: readonly TargetPoint[], plotPx: number, min = 24, max = 44): HitTarget[] {
  if (plotPx <= 0) return points.map((p) => ({ ...p, size: min }));
  const pos = points.map((p) => ({ x: (p.x / 100) * plotPx, y: (p.y / 100) * plotPx }));
  const gap = min + 0.5;
  for (let pass = 0; pass < 200; pass += 1) {
    let moved = false;
    for (let i = 0; i < pos.length; i += 1) {
      for (let j = i + 1; j < pos.length; j += 1) {
        const a = pos[i]!;
        const b = pos[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= gap) continue;
        moved = true;
        if (Math.abs(dx) >= Math.abs(dy)) {
          const push = (gap - Math.abs(dx)) / 2;
          const sign = dx === 0 ? (i < j ? 1 : -1) : Math.sign(dx);
          a.x -= sign * push;
          b.x += sign * push;
        } else {
          const push = (gap - Math.abs(dy)) / 2;
          a.y -= Math.sign(dy) * push;
          b.y += Math.sign(dy) * push;
        }
      }
    }
    if (!moved) break;
  }
  return pos.map((p, i) => {
    const room = pos.reduce((nearest, q, j) => (j === i ? nearest : Math.min(nearest, Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)))), Infinity);
    const size = Math.max(min, Math.min(max, Math.floor(room - 0.5)));
    return { x: (p.x / plotPx) * 100, y: (p.y / plotPx) * 100, size };
  });
}
