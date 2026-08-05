import { minCross, TIGHT, type CheckpointEvaluation, type DoorwayOrientation, type ElevatorOrientation, type Item } from '@/core/geometry';
import { formatMeasurement, formatSignedMeasurement, type Units } from '@/core/units/convert';

export const CONFIDENCE_LINE = 'Confidence high · tolerance ±0.6 in on hand measurements';

export const DISCLAIMER = 'Guidance, not a guarantee. We work from the numbers you give us — walk the route before delivery day.';

/** "Needs 33.0 in · opening 30.0 in  −3.0 in" — the maths line under each checkpoint in the route timeline. */
export function mathsLine(item: Item, evaluation: CheckpointEvaluation, units: Units): string {
  const { checkpoint: cp, clearance } = evaluation;
  const delta = formatSignedMeasurement(clearance, units);

  if (cp.kind === 'door') {
    return `Needs ${formatMeasurement(minCross(item), units)} · opening ${formatMeasurement(cp.w, units)}  ${delta}`;
  }
  if (cp.kind === 'car') {
    if (evaluation.orientation === 'flat') {
      const diag = Math.sqrt(cp.w ** 2 + cp.dp ** 2);
      return `Needs ${formatMeasurement(item.l, units)} · car diagonal ${formatMeasurement(diag, units)}  ${delta}`;
    }
    return `Needs ${formatMeasurement(item.l, units)} upright · ceiling ${formatMeasurement(cp.ceil, units)}  ${delta}`;
  }
  const inner = Math.min(cp.w1, cp.w2);
  const needs = inner - clearance;
  return `Needs ${formatMeasurement(needs, units)} · narrow side ${formatMeasurement(inner, units)}  ${delta}`;
}

export function orientationSentence(evaluation: CheckpointEvaluation): string {
  const { checkpoint: cp } = evaluation;
  if (cp.kind === 'door') {
    const o = evaluation.orientation as DoorwayOrientation;
    if (o.kind === 'upright') return 'Goes through upright, no tilt needed.';
    if (o.kind === 'on-end') return `Must be turned on end — about ${o.tiltAngle}° of tilt to clear the trim.`;
    return 'No orientation gets it through. Both cross-section sides are wider than the opening.';
  }
  if (cp.kind === 'car') {
    const o = evaluation.orientation as ElevatorOrientation;
    return o === 'flat' ? 'Lays flat on the diagonal.' : 'Will not lay flat — has to be stood upright in the car.';
  }
  return 'Pivot on the long axis. Sliders under the feet, one person on each end.';
}

export function toleranceNote(evaluation: CheckpointEvaluation): string {
  return `${orientationSentence(evaluation)} Hand measurements carry ±0.6 in either way, which is why we call anything under ${formatMeasurement(TIGHT, 'in')} tight rather than fine.`;
}

/** Verdict screen subtitle — always names the blocker and the number. */
export function verdictSubtitle(blockerName: string, item: Item, blocker: CheckpointEvaluation, units: Units): string {
  const name = blockerName.toLowerCase();
  if (blocker.clearance < 0) {
    return `It gets as far as the ${name} and stops ${formatMeasurement(Math.abs(blocker.clearance), units)} short. Everything before that is fine.`;
  }
  if (blocker.clearance < TIGHT) {
    return `It goes in, but the ${name} leaves you only ${formatMeasurement(blocker.clearance, units)}. Plan for it rather than hoping.`;
  }
  return `Clear the whole way. Tightest point is the ${name} at ${formatMeasurement(blocker.clearance, units)}.`;
}

export function blockerHeading(blocker: CheckpointEvaluation): string {
  if (blocker.clearance < 0) return 'THE BLOCKER';
  if (blocker.clearance < TIGHT) return 'THE TIGHT SPOT';
  return 'THE TIGHTEST POINT';
}

export function whyCta(blocker: CheckpointEvaluation): string {
  return blocker.clearance >= TIGHT ? 'What to watch for' : 'Why, and what to do';
}

/** The aperture screen's per-checkpoint note — richer than `orientationSentence`, grounded in the same numbers. */
export function apertureNote(item: Item, evaluation: CheckpointEvaluation, units: Units): string {
  const { checkpoint: cp, clearance } = evaluation;
  const fmt = (v: number) => formatMeasurement(v, units);
  const mc = minCross(item);

  if (cp.kind === 'door') {
    if (clearance < 0) {
      return `Sweep the dial. Nothing gets below ${fmt(mc)}, and the opening is ${fmt(cp.w)}. There is no angle that works here — this is the checkpoint that decides the whole route.`;
    }
    return `Flat, it presents ${fmt(item.d)}. Turned on end it presents ${fmt(mc)}, which clears by ${fmt(clearance)}. Get to the working angle before you lift.`;
  }

  if (cp.kind === 'car') {
    const diag = Math.sqrt(cp.w ** 2 + cp.dp ** 2);
    if (evaluation.orientation === 'flat') {
      return `Lays flat on the car diagonal with ${fmt(diag - item.l)} to spare.`;
    }
    return `At ${fmt(item.l)} long it will not lay flat on a ${fmt(diag)} diagonal. It has to be stood upright, and the car ceiling is ${fmt(cp.ceil)}. That works, but hold the doors and take your time.`;
  }

  const inner = Math.min(cp.w1, cp.w2);
  const needs = inner - clearance;
  return `The pivot needs ${fmt(needs)} against a narrow side of ${fmt(inner)}. Sliders under the feet, one person on each end, and swing the long axis into the wider corridor first.`;
}

/** Opening / Item needs values for the Why screen's 4-row readout card. */
export function blockerReadout(item: Item, blocker: CheckpointEvaluation) {
  const { checkpoint: cp, clearance, status } = blocker;
  const opening = cp.kind === 'door' ? cp.w : cp.kind === 'car' ? cp.ceil : Math.min(cp.w1, cp.w2);
  const itemNeeds = cp.kind === 'car' ? item.l : minCross(item);
  return { opening, itemNeeds, shortByOrClearance: Math.abs(clearance), status };
}
