import { GOBLIN, WORLD } from './config';
import { moveFeathers, shoot } from './feathers';
import { moveGoblins, spawnGoblins } from './goblins';
import { moveGoose } from './goose';
import type { Intent, Run, RunEvent } from './types';

export type * from './types';

export function createRun(options: { random?: () => number; spawning?: boolean } = {}): Run {
  return {
    goose: { x: WORLD.width / 2, y: 540 },
    goblins: [],
    feathers: [],
    fireIn: 0,
    spawnIn: 1,
    spawnEvery: GOBLIN.spawnEvery,
    nextId: 1,
    random: options.random ?? Math.random,
    spawning: options.spawning ?? true,
  };
}

export function step(run: Run, intent: Intent, dt: number): RunEvent[] {
  const events: RunEvent[] = [];
  spawnGoblins(run, dt);
  moveGoose(run, intent, dt);
  shoot(run, intent, dt, events);
  moveGoblins(run, dt);
  moveFeathers(run, dt, events);
  return events;
}
