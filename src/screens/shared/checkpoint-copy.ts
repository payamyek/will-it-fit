import type { Checkpoint } from '@/core/geometry';
import { formatMeasurement, unitLabel, type Units } from '@/core/units/convert';

export const CHECKPOINT_KIND_LABEL: Record<Checkpoint['kind'], string> = {
  door: 'DOORWAY',
  corner: 'CORNER',
  car: 'ELEVATOR',
};

/** Mono spec line shown alongside a checkpoint's name across Home Profile, Verdict, and Why/Fix. */
export function checkpointSpec(cp: Checkpoint, units: Units): string {
  const f = (v: number) => formatMeasurement(v, units);
  if (cp.kind === 'door') return `${f(cp.w)} × ${f(cp.ht)} ${unitLabel(units)}`;
  if (cp.kind === 'car') return `Car ${f(cp.w)} × ${f(cp.dp)} · door ${f(cp.doorW)} ${unitLabel(units)}`;
  return `${f(cp.w1)} × ${f(cp.w2)} ${unitLabel(units)}`;
}

export function formatUpdatedDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * The corridor-comparable width used to draw a checkpoint to scale on the
 * verdict screen's route ribbon (TOKENS.md: 2.0 px/in). Distinct from
 * `blockerReadout`'s "opening" value — for an elevator the ribbon draws the
 * door width people actually carry the item through, not the ceiling height.
 */
export function openingWidth(cp: Checkpoint): number {
  if (cp.kind === 'door') return cp.w;
  if (cp.kind === 'car') return cp.doorW;
  return Math.min(cp.w1, cp.w2);
}
