import { doorwayClearance, doorwayOrientation, presented } from './doorway';
import type { DoorCheckpoint, Item } from './types';

describe('doorwayClearance', () => {
  it('is the opening width minus the minimum cross-section', () => {
    const item: Item = { l: 84, d: 38, h: 33 };
    const cp: DoorCheckpoint = { kind: 'door', w: 36, ht: 84 };
    expect(doorwayClearance(item, cp)).toBeCloseTo(3.0, 5);
  });

  it('ignores clear height (ht) entirely — width is the only binding dimension', () => {
    const item: Item = { l: 84, d: 38, h: 33 };
    const shortDoor: DoorCheckpoint = { kind: 'door', w: 36, ht: 10 };
    const tallDoor: DoorCheckpoint = { kind: 'door', w: 36, ht: 500 };
    expect(doorwayClearance(item, shortDoor)).toBe(doorwayClearance(item, tallDoor));
  });
});

describe('doorwayOrientation', () => {
  it('goes through upright when depth already fits', () => {
    const item: Item = { l: 30, d: 28, h: 26 };
    const cp: DoorCheckpoint = { kind: 'door', w: 30, ht: 80 };
    expect(doorwayOrientation(item, cp)).toEqual({ kind: 'upright' });
  });

  it('reports a tilt angle when turned on end still clears', () => {
    const item: Item = { l: 84, d: 38, h: 33 };
    const cp: DoorCheckpoint = { kind: 'door', w: 36, ht: 84 };
    const result = doorwayOrientation(item, cp);
    expect(result.kind).toBe('on-end');
    if (result.kind === 'on-end') {
      expect(result.tiltAngle).toBe(44);
    }
  });

  it('reports none when no orientation clears', () => {
    const item: Item = { l: 84, d: 38, h: 33 };
    const cp: DoorCheckpoint = { kind: 'door', w: 30, ht: 80 };
    expect(doorwayOrientation(item, cp)).toEqual({ kind: 'none' });
  });
});

describe('presented', () => {
  const item: Item = { l: 84, d: 38, h: 33 };

  it('equals depth at 0 degrees', () => {
    expect(presented(item, 0)).toBeCloseTo(38, 5);
  });

  it('equals height at 90 degrees', () => {
    expect(presented(item, 90)).toBeCloseTo(33, 5);
  });

  it('is monotonically between d and h across the sweep', () => {
    const at45 = presented(item, 45);
    expect(at45).toBeGreaterThan(Math.min(item.d, item.h));
  });
});
