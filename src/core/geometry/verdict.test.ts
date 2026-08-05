import { statusFor, TIGHT } from './verdict';

describe('statusFor', () => {
  it("is WONT_FIT below zero clearance", () => {
    expect(statusFor(-0.1)).toBe('WONT_FIT');
  });

  it('is TIGHT at exactly zero clearance', () => {
    expect(statusFor(0)).toBe('TIGHT');
  });

  it('is TIGHT just under the threshold', () => {
    expect(statusFor(TIGHT - 0.1)).toBe('TIGHT');
  });

  it('is FITS at exactly the TIGHT threshold', () => {
    expect(statusFor(TIGHT)).toBe('FITS');
  });

  it('is FITS comfortably above the threshold', () => {
    expect(statusFor(10)).toBe('FITS');
  });
});
