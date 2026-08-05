import { evaluateCorner } from './corner';
import { doorwayClearance, doorwayOrientation, type DoorwayOrientation } from './doorway';
import { evaluateElevator, type ElevatorOrientation } from './elevator';
import type { Checkpoint, Item, Status } from './types';
import { statusFor } from './verdict';

export type CheckpointEvaluation<C extends Checkpoint = Checkpoint> = {
  checkpoint: C;
  clearance: number;
  status: Status;
  orientation: DoorwayOrientation | ElevatorOrientation | null;
};

export function evaluateCheckpoint<C extends Checkpoint>(item: Item, cp: C): CheckpointEvaluation<C> {
  if (cp.kind === 'door') {
    const clearance = doorwayClearance(item, cp);
    return { checkpoint: cp, clearance, status: statusFor(clearance), orientation: doorwayOrientation(item, cp) };
  }
  if (cp.kind === 'car') {
    const { clearance, orientation } = evaluateElevator(item, cp);
    return { checkpoint: cp, clearance, status: statusFor(clearance), orientation };
  }
  const clearance = evaluateCorner(item, cp);
  return { checkpoint: cp, clearance, status: statusFor(clearance), orientation: null };
}

/** Evaluates every checkpoint on the route. Never truncate at the first blocker. */
export function evaluateRoute<C extends Checkpoint>(item: Item, route: C[]): CheckpointEvaluation<C>[] {
  return route.map((cp) => evaluateCheckpoint(item, cp));
}

/** The route verdict is the worst checkpoint; that checkpoint is the blocker. */
export function worstOf<C extends Checkpoint>(evaluations: CheckpointEvaluation<C>[]): CheckpointEvaluation<C> {
  return evaluations.reduce((worst, current) => (current.clearance < worst.clearance ? current : worst));
}
