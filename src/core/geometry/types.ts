export type Item = {
  l: number;
  d: number;
  h: number;
  legs?: number;
};

export type DoorCheckpoint = { kind: 'door'; w: number; ht: number };
export type CarCheckpoint = { kind: 'car'; w: number; dp: number; ceil: number; doorW: number };
export type CornerCheckpoint = { kind: 'corner'; w1: number; w2: number };

export type Checkpoint = DoorCheckpoint | CarCheckpoint | CornerCheckpoint;

export type Status = 'FITS' | 'TIGHT' | "WONT_FIT";
