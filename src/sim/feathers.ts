import { EGG, FEATHER, GOBLIN, WORLD } from './config';
import type { Intent, Point, Run, RunEvent } from './types';

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function target(run: Run, intent: Intent): Point | undefined {
  if (intent.shoot && intent.aim) return intent.aim;
  if (!intent.autoFire) return undefined;
  let nearest: Point | undefined;
  for (const g of run.goblins) {
    if (g.y >= 0 && (!nearest || distance(g, run.goose) < distance(nearest, run.goose))) nearest = g;
  }
  return nearest;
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
    const hit = run.goblins.findIndex((g) => distance(g, f) < GOBLIN.radius + FEATHER.radius);
    if (hit >= 0) {
      const [{ x, y, egg }] = run.goblins.splice(hit, 1);
      if (egg) {
        Object.assign(egg, { at: 'falling', x, y, landY: Math.max(y, EGG.landsAt) });
        events.push({ type: 'eggDropped' });
      }
      events.push({ type: 'goblinHit' });
      return false;
    }
    return f.x > 0 && f.x < WORLD.width && f.y > 0 && f.y < WORLD.height;
  });
}
