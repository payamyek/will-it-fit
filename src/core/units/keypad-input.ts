export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'] as const;
export type KeypadKey = (typeof KEYPAD_KEYS)[number];

const BACKSPACE = '⌫';
const MAX_SIGNIFICANT_DIGITS = 4;

/**
 * Appends a keypad key to a raw entry string: `.` inserts a single decimal
 * point (prefixing `0` if empty), `⌫` deletes, and digits are capped at 4
 * significant digits (decimal point excluded from the count).
 */
export function applyKeypadInput(current: string, key: KeypadKey): string {
  if (key === BACKSPACE) return current.slice(0, -1);
  if (key === '.') {
    if (current.includes('.')) return current;
    return `${current || '0'}.`;
  }
  if (current.replace('.', '').length >= MAX_SIGNIFICANT_DIGITS) return current;
  return current + key;
}
