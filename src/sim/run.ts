import { GOBLIN, WORLD } from './config';
import { moveEggs, newEggs } from './eggs';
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
    eggs: newEggs(),
    over: false,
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
  if (run.over) return events;
  spawnGoblins(run, dt);
  moveGoose(run, intent, dt);
  shoot(run, intent, dt, events);
  moveGoblins(run, dt, events);
  moveFeathers(run, dt, events);
  moveEggs(run, dt, events);
  if (run.eggs.every((e) => e.at === 'lost')) {
    run.over = true;
    events.push({ type: 'gameOver' });
  }
  return events;
}
