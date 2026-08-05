import type { Item } from './types';

/** The binding cross-section for any opening: the smaller of depth and height. */
export function minCross(item: Item): number {
  return Math.min(item.d, item.h);
}
