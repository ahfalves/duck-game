import { BOSS, GOBLIN, NEST, PROWL, ROCK, WAVE, WORLD } from './config';
import { eggsInNest } from './eggs';
import type { Egg, Goblin, GoblinKind, Point, Run, RunEvent } from './types';
import { waveMix } from './waves';

export const radiusOf = (kind: GoblinKind) => (kind === 'boss' ? BOSS.radius : GOBLIN[kind].radius);

export function spawnGoblin(run: Run, x: number, y: number, kind: GoblinKind = 'regular') {
  const hits = kind === 'boss' ? BOSS.hits : GOBLIN[kind].hits;
  const id = run.nextId++;
  const goblin: Goblin = { id, x, y, kind, hits, pace: id % 2 ? 1 : -1 };
  if (kind === 'boss') goblin.boss = { throwIn: BOSS.throwEvery, callIn: BOSS.callEvery, sway: 1 };
  run.goblins.push(goblin);
  return goblin;
}

/** The Boss hovers over the farm, sways, throws rocks and calls in Regular Goblins. */
function moveBoss(run: Run, goblin: Goblin, dt: number, events: RunEvent[]) {
  const boss = goblin.boss!;
  if (goblin.y < BOSS.height) {
    goblin.y = Math.min(BOSS.height, goblin.y + BOSS.speed * dt);
    return;
  }
  goblin.x += boss.sway * BOSS.speed * dt;
  // It stays within reach of the Nest, however wide the window is.
  const edge = BOSS.radius + WORLD.margin;
  const min = Math.max(run.field.left + edge, NEST.x - BOSS.roam);
  const max = Math.min(run.field.right - edge, NEST.x + BOSS.roam);
  if (goblin.x < min || goblin.x > max) {
    boss.sway = goblin.x < min ? 1 : -1;
    goblin.x = Math.min(max, Math.max(min, goblin.x));
  }
  boss.throwIn -= dt;
  if (boss.throwIn <= 0) {
    const dx = run.goose.x - goblin.x;
    const dy = run.goose.y - goblin.y;
    const length = Math.hypot(dx, dy) || 1;
    run.rocks.push({ x: goblin.x, y: goblin.y, vx: (dx / length) * ROCK.speed, vy: (dy / length) * ROCK.speed });
    const fights = run.wave.number / WAVE.bossEvery;
    boss.throwIn = Math.max(BOSS.fastestThrowEvery, BOSS.throwEvery * 0.85 ** (fights - 1));
    events.push({ type: 'rockThrown' });
  }
  boss.callIn -= dt;
  if (boss.callIn <= 0) {
    boss.callIn = BOSS.callEvery;
    for (let i = 0; i < BOSS.calls && run.goblins.length + i < BOSS.crowd; i++) {
      called.push({ x: goblin.x + (i % 2 ? 1 : -1) * BOSS.radius, y: goblin.y + 20 });
    }
  }
}

/** Goblins the Boss has called this step; they join once everyone has moved. */
const called: Point[] = [];

export function moveRocks(run: Run, dt: number) {
  run.rocks = run.rocks.filter((rock) => {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    return rock.x > run.field.left - ROCK.radius && rock.x < run.field.right + ROCK.radius && rock.y < WORLD.height + ROCK.radius;
  });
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
  const pace = GOBLIN.speed * waveMix(run.wave.number).speed * dt;
  run.goblins = run.goblins.filter((goblin) => {
    if (goblin.kind === 'boss') {
      moveBoss(run, goblin, dt, events);
      return true;
    }
    const reach = pace * GOBLIN[goblin.kind].speed;
    const { egg } = goblin;
    if (egg) {
      goblin.y -= reach;
      if (goblin.y > -radiusOf(goblin.kind)) return true;
      egg.at = 'lost';
      events.push({ type: 'eggLost' });
      return false;
    }
    const prey = nearestPrey(run, goblin);
    if (!prey) {
      prowl(goblin, reach * PROWL.speed);
      return true;
    }
    approach(goblin, prey.at, reach);
    if (Math.hypot(goblin.x - prey.at.x, goblin.y - prey.at.y) < radiusOf(goblin.kind)) take(goblin, prey.egg, events);
    return true;
  });
  for (const { x, y } of called.splice(0)) spawnGoblin(run, x, y);
}

/** The closest egg to steal, or else the closest spot where a falling one will land. */
function nearestPrey(run: Run, from: Point): { at: Point; egg?: Egg } | undefined {
  const places: { at: Point; egg?: Egg }[] = run.eggs
    .filter((e) => e.at === 'fallen')
    .map((egg) => ({ at: egg, egg }));
  const [nested] = eggsInNest(run);
  if (nested) places.push({ at: NEST, egg: nested });
  if (!places.length) {
    for (const egg of run.eggs) if (egg.at === 'falling') places.push({ at: { x: egg.x, y: egg.landY } });
  }
  const far = (p: Point) => Math.hypot(p.x - from.x, p.y - from.y);
  return places.sort((a, b) => far(a.at) - far(b.at))[0];
}

/** With every egg out of reach, goblins pace to and fro over the Nest, at different heights. */
function prowl(goblin: Goblin, reach: number) {
  const to = { x: NEST.x + goblin.pace * PROWL.range, y: NEST.y - 30 - (goblin.id % 4) * 20 };
  approach(goblin, to, reach);
  if (Math.hypot(goblin.x - to.x, goblin.y - to.y) < 2) goblin.pace = -goblin.pace;
}

function take(goblin: Goblin, egg: Goblin['egg'], events: RunEvent[]) {
  if (!egg) return;
  egg.at = 'goblin';
  goblin.egg = egg;
  events.push({ type: 'eggTaken' });
}
