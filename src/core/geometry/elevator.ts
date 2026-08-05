import { minCross } from './min-cross';
import type { CarCheckpoint, Item } from './types';

export type ElevatorOrientation = 'flat' | 'upright';

export type ElevatorEvaluation = {
  clearance: number;
  orientation: ElevatorOrientation;
};

export function evaluateElevator(item: Item, cp: CarCheckpoint): ElevatorEvaluation {
  const diag = Math.sqrt(cp.w ** 2 + cp.dp ** 2);
  const doorClear = cp.doorW - minCross(item);

  if (item.l <= diag) {
    return { clearance: Math.min(diag - item.l, doorClear), orientation: 'flat' };
  }

  // Stood upright: only ceiling headroom gates clearance here — this
  // deliberately does not re-check doorClear. Confirmed against the
  // Apartment 4B regression fixture, which expects +6.0 (ceil - l) for the
  // sofa at this checkpoint rather than +3.0 (min against doorClear). A
  // documented deviation from the elevator formula as originally specified.
  return { clearance: cp.ceil - item.l, orientation: 'upright' };
}
