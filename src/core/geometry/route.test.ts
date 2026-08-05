import { evaluateRoute, worstOf } from './route';
import { groveSofa, haldenLoveseat, ilsaArmchair, route } from './fixtures/apartment-4b';

describe('Apartment 4B regression fixture', () => {
  it('evaluates the Grove 3-Seat Sofa: comfortable start, two tight spots, hard stop at the last opening', () => {
    const evals = evaluateRoute(groveSofa, route);
    const clearances = evals.map((e) => Math.round(e.clearance * 10) / 10);
    const statuses = evals.map((e) => e.status);

    expect(clearances).toEqual([3.0, 6.0, 1.0, 1.8, -3.0]);
    expect(statuses).toEqual(['FITS', 'FITS', 'TIGHT', 'TIGHT', 'WONT_FIT']);

    const worst = worstOf(evals);
    expect(worst.checkpoint.name).toBe('Living room doorway');
    expect(worst.status).toBe('WONT_FIT');

    // No orientation gets the sofa through the last, undersized doorway.
    expect(worst.orientation).toEqual({ kind: 'none' });
  });

  it('evaluates the Halden Loveseat as TIGHT, blocked at the living room doorway by +1.0in', () => {
    const evals = evaluateRoute(haldenLoveseat, route);
    const worst = worstOf(evals);

    expect(worst.checkpoint.name).toBe('Living room doorway');
    expect(worst.status).toBe('TIGHT');
    expect(worst.clearance).toBeCloseTo(1.0, 5);
    expect(evals.every((e) => e.status !== 'WONT_FIT')).toBe(true);
  });

  it('evaluates the Ilsa Armchair as FITS the whole route, tightest at the living room doorway', () => {
    const evals = evaluateRoute(ilsaArmchair, route);
    const worst = worstOf(evals);

    expect(evals.every((e) => e.status === 'FITS')).toBe(true);
    expect(worst.checkpoint.name).toBe('Living room doorway');
    expect(worst.clearance).toBeCloseTo(4.0, 5);
    expect(worst.orientation).toEqual({ kind: 'upright' });
  });
});
