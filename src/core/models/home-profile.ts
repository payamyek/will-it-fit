import type { Checkpoint } from '@/core/geometry';

export type SavedCheckpoint = Checkpoint & {
  id: string;
  name: string;
  note?: string;
  order: number;
};

/**
 * The Home Profile — checkpoints, name, last-updated — must persist locally
 * and survive reinstall where possible. Never clear or overwrite stored
 * measurements without explicit user action.
 */
export type HomeProfile = {
  id: string;
  name: string;
  checkpoints: SavedCheckpoint[];
  createdAt: string;
  updatedAt: string;
};
