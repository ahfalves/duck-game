import { GOOSE, WORLD } from './config';

export interface Point { x: number; y: number }

/** What the player wants this frame. */
export interface Intent {
  /** Keyboard direction, each axis from -1 to 1. */
  move?: Point;
  /** Where a drag is leading the goose. */
  target?: Point;
}

export type RunEvent = never;

export interface Run {
  goose: Point;
  random: () => number;
  spawning: boolean;
}

export function createRun(options: { random?: () => number; spawning?: boolean } = {}): Run {
  return {
    goose: { x: WORLD.width / 2, y: 540 },
    random: options.random ?? Math.random,
    spawning: options.spawning ?? true,
  };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function step(run: Run, intent: Intent, dt: number): RunEvent[] {
  moveGoose(run, intent, dt);
  return [];
}

function moveGoose(run: Run, intent: Intent, dt: number) {
  const { goose } = run;
  const reach = GOOSE.speed * dt;
  let dx = 0;
  let dy = 0;
  if (intent.target) {
    dx = intent.target.x - goose.x;
    dy = intent.target.y - goose.y;
  } else if (intent.move) {
    dx = intent.move.x * reach;
    dy = intent.move.y * reach;
  }
  const length = Math.hypot(dx, dy);
  if (length > reach) {
    dx *= reach / length;
    dy *= reach / length;
  }
  goose.x = clamp(goose.x + dx, WORLD.margin, WORLD.width - WORLD.margin);
  goose.y = clamp(goose.y + dy, WORLD.groundTop, WORLD.groundBottom);
}
