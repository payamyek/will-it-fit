import { minCross } from './min-cross';
import type { DoorCheckpoint, Item } from './types';

export type DoorwayOrientation =
  | { kind: 'upright' }
  | { kind: 'on-end'; tiltAngle: number }
  | { kind: 'none' };

export function doorwayClearance(item: Item, cp: DoorCheckpoint): number {
  return cp.w - minCross(item);
}

export function doorwayOrientation(item: Item, cp: DoorCheckpoint): DoorwayOrientation {
  if (item.d <= cp.w) return { kind: 'upright' };
  if (item.h <= cp.w) {
    const hyp = Math.sqrt(item.d ** 2 + item.h ** 2);
    const tiltAngle = Math.round((Math.acos(Math.min(1, cp.w / hyp)) * 180) / Math.PI);
    return { kind: 'on-end', tiltAngle };
  }
  return { kind: 'none' };
}

/**
 * Cross-section width presented to an opening at an arbitrary tilt `a` (degrees).
 * At a=0 this is `d`; at a=90 it is `h`. The minimum over the sweep is
 * `min(d, h)` — why minCross is binding, and why no angle works once
 * minCross exceeds the opening.
 */
export function presented(item: Item, angleDegrees: number): number {
  const rad = (angleDegrees * Math.PI) / 180;
  return item.d * Math.cos(rad) + item.h * Math.sin(rad);
}
