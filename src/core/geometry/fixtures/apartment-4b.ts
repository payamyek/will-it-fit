import type { Checkpoint, Item } from '../types';

/**
 * Permanent regression fixture. The design prototype
 * (docs/design/prototype/Will It Fit FINAL.dc.html) uses this route and
 * item set, tuned so the story lands: comfortable start, two tight spots,
 * one hard stop at the last opening. See AGENTS.md's geometry engine
 * section for the expected checkpoint-by-checkpoint numbers.
 */
export type NamedCheckpoint = Checkpoint & { name: string };

export const route: NamedCheckpoint[] = [
  { name: 'Building lobby door', kind: 'door', w: 36, ht: 84 },
  { name: 'Service elevator', kind: 'car', w: 48, dp: 52, ceil: 90, doorW: 36 },
  { name: 'Apartment front door', kind: 'door', w: 34, ht: 80 },
  { name: 'Hallway corner', kind: 'corner', w1: 40, w2: 36 },
  { name: 'Living room doorway', kind: 'door', w: 30, ht: 80 },
];

export const groveSofa: Item = { l: 84, d: 38, h: 33, legs: 2.5 };
export const haldenLoveseat: Item = { l: 61, d: 34, h: 29, legs: 2 };
export const ilsaArmchair: Item = { l: 30, d: 28, h: 26, legs: 1.5 };
