import { EGG, FEATHER, WORLD } from './config';
import { radiusOf } from './goblins';
import type { Intent, Point, Run, RunEvent } from './types';

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function target(run: Run, intent: Intent): Point | undefined {
  if (intent.shoot && intent.aim) return intent.aim;
  return intent.autoFire ? { x: run.goose.x, y: 0 } : undefined;
}

export function shoot(run: Run, intent: Intent, dt: number, events: RunEvent[]) {
  run.fireIn = Math.max(0, run.fireIn - dt);
  const at = target(run, intent);
  if (!at || run.fireIn > 0) return;
  const { x, y } = run.goose;
  const length = Math.hypot(at.x - x, at.y - y) || 1;
  run.feathers.push({ x, y, vx: ((at.x - x) / length) * FEATHER.speed, vy: ((at.y - y) / length) * FEATHER.speed });
  run.fireIn = FEATHER.every;
  events.push({ type: 'shot' });
}

export function moveFeathers(run: Run, dt: number, events: RunEvent[]) {
  run.feathers = run.feathers.filter((f) => {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    const hit = run.goblins.findIndex((g) => distance(g, f) < radiusOf(g.kind) + FEATHER.radius);
    if (hit >= 0) {
      strike(run, hit, events);
      return false;
    }
    return f.x > run.field.left && f.x < run.field.right && f.y > 0 && f.y < WORLD.height;
  });
}

/** One Golden Feather lands: a Carrier drops its egg, and a goblin out of hits is defeated. */
function strike(run: Run, index: number, events: RunEvent[]) {
  const goblin = run.goblins[index];
  const { x, y, egg } = goblin;
  if (egg) {
    Object.assign(egg, { at: 'falling', x, y, landY: Math.max(y, EGG.landsAt) });
    delete goblin.egg;
    events.push({ type: 'eggDropped' });
  }
  goblin.hits -= 1;
  events.push({ type: 'goblinHit' });
  if (goblin.hits > 0) return;
  run.goblins.splice(index, 1);
  if (goblin.kind === 'boss') events.push({ type: 'bossDown' });
}
