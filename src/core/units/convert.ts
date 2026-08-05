export type Units = 'in' | 'cm';

const IN_TO_CM = 2.54;

/** All internal maths stays in inches. Conversion to cm happens only here, at display time. */
export function toDisplayValue(valueInches: number, units: Units): number {
  return units === 'cm' ? valueInches * IN_TO_CM : valueInches;
}

/** Manual entry interprets typed values in the current unit and converts to inches on submit. */
export function toInches(value: number, units: Units): number {
  return units === 'cm' ? value / IN_TO_CM : value;
}

/** 1 decimal for inches, 0 for cm. */
export function formatMeasurement(valueInches: number, units: Units): string {
  const display = toDisplayValue(valueInches, units);
  return units === 'cm' ? Math.round(display).toString() : display.toFixed(1);
}

/** Signed clearance/delta readout, e.g. "+3.0 in" / "−3.0 in" (en dash for the negative sign, matching the mockups). */
export function formatSignedMeasurement(valueInches: number, units: Units): string {
  const sign = valueInches < 0 ? '−' : '+';
  return `${sign}${formatMeasurement(Math.abs(valueInches), units)} ${units}`;
}

export function unitLabel(units: Units): string {
  return units === 'cm' ? 'cm' : 'in';
}
