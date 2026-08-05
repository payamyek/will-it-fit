import { formatMeasurement, formatSignedMeasurement, toDisplayValue, toInches } from './convert';

describe('convert', () => {
  it('round-trips inches through cm and back', () => {
    const original = 36;
    const asCm = toDisplayValue(original, 'cm');
    const backToInches = toInches(asCm, 'cm');
    expect(backToInches).toBeCloseTo(original, 10);
  });

  it('leaves inches untouched when units are in', () => {
    expect(toDisplayValue(36, 'in')).toBe(36);
    expect(toInches(36, 'in')).toBe(36);
  });

  it('formats inches to 1 decimal and cm to 0 decimals', () => {
    expect(formatMeasurement(36, 'in')).toBe('36.0');
    expect(formatMeasurement(36, 'cm')).toBe('91');
  });

  it('formats signed deltas with the correct sign', () => {
    expect(formatSignedMeasurement(3, 'in')).toBe('+3.0 in');
    expect(formatSignedMeasurement(-3, 'in')).toBe('−3.0 in');
  });
});
