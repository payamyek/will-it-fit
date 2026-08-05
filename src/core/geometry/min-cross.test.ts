import { minCross } from './min-cross';

describe('minCross', () => {
  it('returns depth when depth is smaller', () => {
    expect(minCross({ l: 84, d: 38, h: 50 })).toBe(38);
  });

  it('returns height when height is smaller', () => {
    expect(minCross({ l: 84, d: 50, h: 33 })).toBe(33);
  });

  it('handles equal depth and height', () => {
    expect(minCross({ l: 84, d: 30, h: 30 })).toBe(30);
  });
});
