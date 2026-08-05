import type { Status } from './types';

/**
 * Inches (≈ 5cm), from the 5–10cm wiggle room recommended by Barker and
 * Stonehouse (PRD source [5]). Hand measurements carry ±0.6in tolerance —
 * this is why anything under TIGHT is called tight rather than fine.
 */
export const TIGHT = 2.0;

export function statusFor(clearance: number): Status {
  if (clearance < 0) return 'WONT_FIT';
  if (clearance < TIGHT) return 'TIGHT';
  return 'FITS';
}
