import { GOBLIN, NEST, WORLD } from './config';
import type { Point, Run } from './types';

export function spawnGoblin(run: Run, x: number, y: number) {
  const goblin = { id: run.nextId++, x, y };
  run.goblins.push(goblin);
  return goblin;
}

export function spawnGoblins(run: Run, dt: number) {
  if (!run.spawning) return;
  run.spawnIn -= dt;
  if (run.spawnIn > 0) return;
  spawnGoblin(run, WORLD.margin + run.random() * (WORLD.width - 2 * WORLD.margin), -GOBLIN.radius);
  run.spawnIn = run.spawnEvery;
  run.spawnEvery = Math.max(GOBLIN.fastestSpawnEvery, run.spawnEvery * GOBLIN.spawnRamp);
}

export function approach(from: Point, to: Point, reach: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const part = length > reach ? reach / length : 1;
  from.x += dx * part;
  from.y += dy * part;
}

export function moveGoblins(run: Run, dt: number) {
  for (const goblin of run.goblins) approach(goblin, NEST, GOBLIN.speed * dt);
}
