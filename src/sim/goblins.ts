import { GOBLIN, NEST, WORLD } from './config';
import { eggsInNest } from './eggs';
import type { Egg, Goblin, Point, Run, RunEvent } from './types';

export function spawnGoblin(run: Run, x: number, y: number) {
  const goblin: Goblin = { id: run.nextId++, x, y };
  run.goblins.push(goblin);
  return goblin;
}

export function spawnGoblins(run: Run, dt: number) {
  if (!run.spawning) return;
  run.spawnIn -= dt;
  if (run.spawnIn > 0) return;
  const { left, right } = run.field;
  spawnGoblin(run, left + WORLD.margin + run.random() * (right - left - 2 * WORLD.margin), -GOBLIN.radius);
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

export function moveGoblins(run: Run, dt: number, events: RunEvent[]) {
  const reach = GOBLIN.speed * dt;
  run.goblins = run.goblins.filter((goblin) => {
    const { egg } = goblin;
    if (egg) {
      goblin.y -= reach;
      if (goblin.y > -GOBLIN.radius) return true;
      egg.at = 'lost';
      events.push({ type: 'eggLost' });
      return false;
    }
    const prey = nearestPrey(run, goblin);
    approach(goblin, prey.at, reach);
    if (Math.hypot(goblin.x - prey.at.x, goblin.y - prey.at.y) < GOBLIN.radius) take(goblin, prey.egg, events);
    return true;
  });
}

/** The closest place with an egg to steal; an empty Nest if there is none. */
function nearestPrey(run: Run, from: Point): { at: Point; egg?: Egg } {
  const places: { at: Point; egg?: Egg }[] = run.eggs
    .filter((e) => e.at === 'fallen')
    .map((egg) => ({ at: egg, egg }));
  const [nested] = eggsInNest(run);
  if (nested) places.push({ at: NEST, egg: nested });
  const far = (p: Point) => Math.hypot(p.x - from.x, p.y - from.y);
  return places.sort((a, b) => far(a.at) - far(b.at))[0] ?? { at: NEST };
}

function take(goblin: Goblin, egg: Goblin['egg'], events: RunEvent[]) {
  if (!egg) return;
  egg.at = 'goblin';
  goblin.egg = egg;
  events.push({ type: 'eggTaken' });
}
