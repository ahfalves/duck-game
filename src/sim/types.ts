export interface Point { x: number; y: number }

/** What the player wants this frame. */
export interface Intent {
  /** Keyboard direction, each axis from -1 to 1. */
  move?: Point;
  /** Where a drag is leading the goose. */
  target?: Point;
  /** Where the mouse points. */
  aim?: Point;
  shoot?: boolean;
  /** Phones: the goose shoots by itself. */
  autoFire?: boolean;
}

export type RunEvent = { type: 'shot' } | { type: 'goblinHit' };

export interface Goblin extends Point { id: number }

export interface Feather extends Point { vx: number; vy: number }

export interface Run {
  goose: Point;
  goblins: Goblin[];
  feathers: Feather[];
  fireIn: number;
  spawnIn: number;
  spawnEvery: number;
  nextId: number;
  random: () => number;
  spawning: boolean;
}
