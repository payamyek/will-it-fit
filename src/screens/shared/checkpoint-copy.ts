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
