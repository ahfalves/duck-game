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
  /** The Flight button is pressed. */
  flight?: boolean;
}

export type RunEvent = { type: 'shot' | 'goblinHit' | 'eggTaken' | 'eggDropped' | 'eggRecovered' | 'eggCaught' | 'eggLost' | 'flightStarted' | 'stunned' | 'gameOver' };

export interface Goblin extends Point {
  id: number;
  /** The egg a Carrier is holding. */
  egg?: Egg;
}

export interface Egg extends Point {
  id: number;
  /** Where a falling egg will come to rest. */
  landY: number;
  at: 'nest' | 'goblin' | 'falling' | 'fallen' | 'goose' | 'lost';
}

export interface Feather extends Point { vx: number; vy: number }

/** The side edges of the play area. A wide window has more farm on both sides of the Nest. */
export interface Field { left: number; right: number }

export interface Run {
  field: Field;
  goose: Point;
  goblins: Goblin[];
  feathers: Feather[];
  eggs: Egg[];
  over: boolean;
  /** Seconds of Flight left, and seconds until it can be used again. */
  flight: { left: number; recharge: number };
  /** Seconds the goose stays Stunned, and then cannot be Stunned again. */
  stun: { left: number; immune: number };
  fireIn: number;
  spawnIn: number;
  spawnEvery: number;
  nextId: number;
  random: () => number;
  spawning: boolean;
}
