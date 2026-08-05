import { minCross } from './min-cross';
import type { CornerCheckpoint, Item } from './types';

// ⚠ PLACEHOLDER — DO NOT SHIP.
//
// This is a monotone fudge tuned to produce plausible demo numbers, not the
// closed-form solution. Per PRD Risk 1, the tractable case — a known
// rectangle of given length and depth through a right-angled corner of two
// known corridor widths — does have a closed-form solution. The danger:
// published literature assumes the item stays flat, but real movers tilt,
// and 3D tilt through a corner has no clean published solution.
//
// Plan: implement the flat closed form for V1, validate against physically
// measured corners, and treat full 3D tilt as v1.5. Leave this warning in
// place until the closed form lands.
export function evaluateCorner(item: Item, cp: CornerCheckpoint): number {
  const inner = Math.min(cp.w1, cp.w2);
  return inner - minCross(item) - Math.max(0, item.l - 72) * 0.1;
}
