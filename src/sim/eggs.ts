import { EGG, FLIGHT, NEST } from './config';
import { airborne } from './goose';
import type { Run, RunEvent } from './types';

export function newEggs(): Run['eggs'] {
  return [0, 1, 2].map((id) => ({ id, at: 'nest' as const, x: 0, y: 0, landY: 0 }));
}

export const eggsInNest = (run: Run) => run.eggs.filter((e) => e.at === 'nest');

export function moveEggs(run: Run, dt: number, events: RunEvent[]) {
  const { goose } = run;
  for (const egg of run.eggs) {
    if (egg.at === 'falling' && airborne(run) && Math.hypot(egg.x - goose.x, egg.y - goose.y) < FLIGHT.catchReach) {
      egg.at = 'nest';
      events.push({ type: 'eggCaught' });
    } else if (egg.at === 'falling') {
      egg.y = Math.min(egg.landY, egg.y + EGG.fallSpeed * dt);
      if (egg.y === egg.landY) egg.at = 'fallen';
    } else if (egg.at === 'fallen') {
      const free = !airborne(run) && !run.eggs.some((other) => other.at === 'goose');
      if (free && Math.hypot(egg.x - goose.x, egg.y - goose.y) < EGG.pickUpReach) egg.at = 'goose';
    } else if (egg.at === 'goose') {
      egg.x = goose.x;
      egg.y = goose.y;
      if (Math.hypot(goose.x - NEST.x, goose.y - NEST.y) < EGG.nestReach) {
        egg.at = 'nest';
        events.push({ type: 'eggRecovered' });
      }
    }
  }
}
