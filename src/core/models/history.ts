import type { Item, Status } from '@/core/geometry';

export type CheckStatus = Status;

export type HistoryPerCheckpoint = {
  checkpointId: string;
  name: string;
  clearance: number;
  status: CheckStatus;
};

/** A saved check result. Verdicts are re-derived for display, never mutated after the fact. */
export type HistoryEntry = {
  id: string;
  itemName: string;
  item: Item;
  profileId: string;
  /** Denormalized snapshot — survives profile rename/deletion. */
  profileName: string;
  status: CheckStatus;
  blockerCheckpointName?: string;
  perCheckpoint: HistoryPerCheckpoint[];
  createdAt: string;
};
