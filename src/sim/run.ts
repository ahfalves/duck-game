import { WORLD } from './config';
import { moveEggs, newEggs } from './eggs';
import { moveFeathers, shoot } from './feathers';
import { moveGoblins, moveRocks } from './goblins';
import { moveGoose, updateFlight, updateStun } from './goose';
import type { Field, Intent, Run, RunEvent } from './types';
import { runWave, startWave } from './waves';

export type * from './types';

export function createRun(options: { random?: () => number; spawning?: boolean; wave?: number; field?: Field } = {}): Run {
  const run: Run = {
    field: options.field ?? { left: 0, right: WORLD.width },
    goose: { x: WORLD.width / 2, y: 540 },
    goblins: [],
    feathers: [],
    eggs: newEggs(),
    rocks: [],
    wave: { number: 1, queue: [], rest: 0 },
    over: false,
    flight: { left: 0, recharge: 0 },
    stun: { left: 0, immune: 0 },
    fireIn: 0,
    spawnIn: 1,
    nextId: 1,
    random: options.random ?? Math.random,
    spawning: options.spawning ?? true,
  };
  startWave(run, options.wave ?? 1, []);
  return run;
}

export function step(run: Run, intent: Intent, dt: number): RunEvent[] {
  const events: RunEvent[] = [];
  if (run.over) return events;
  runWave(run, dt, events);
  updateFlight(run, intent, dt, events);
  const stunned = run.stun.left > 0;
  if (!stunned) {
    moveGoose(run, intent, dt);
    shoot(run, intent, dt, events);
  }
  moveGoblins(run, dt, events);
  moveFeathers(run, dt, events);
  moveRocks(run, dt);
  moveEggs(run, dt, events);
  updateStun(run, dt, events);
  if (run.eggs.every((e) => e.at === 'lost')) {
    run.over = true;
    events.push({ type: 'gameOver' });
  }
  return events;
}
