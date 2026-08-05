import { evaluateElevator } from './elevator';
import type { CarCheckpoint, Item } from './types';

describe('evaluateElevator', () => {
  it('lays flat on the diagonal when item length fits, gated by both car and door', () => {
    const item: Item = { l: 61, d: 34, h: 29 };
    const cp: CarCheckpoint = { kind: 'car', w: 48, dp: 52, ceil: 90, doorW: 36 };
    // diag = sqrt(48^2+52^2) = 70.77; diag - l = 9.77; doorClear = 36 - 29 = 7
    const result = evaluateElevator(item, cp);
    expect(result.orientation).toBe('flat');
    expect(result.clearance).toBeCloseTo(7, 1);
  });

  it('must stand upright when item length exceeds the diagonal, gated by ceiling only', () => {
    const item: Item = { l: 84, d: 38, h: 33 };
    const cp: CarCheckpoint = { kind: 'car', w: 48, dp: 52, ceil: 90, doorW: 36 };
    // diag ≈ 70.77 < l=84, so upright. clearance = ceil - l = 6, NOT
    // min(6, doorClear=3) — doorClear intentionally does not gate this branch.
    const result = evaluateElevator(item, cp);
    expect(result.orientation).toBe('upright');
    expect(result.clearance).toBeCloseTo(6, 5);
  });
});
