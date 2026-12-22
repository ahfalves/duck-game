import { EGG, GOOSE, WORLD } from './config';
import type { Intent, Run } from './types';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function moveGoose(run: Run, intent: Intent, dt: number) {
  const { goose } = run;
  const laden = run.eggs.some((e) => e.at === 'goose');
  const reach = GOOSE.speed * (laden ? EGG.carrySlowdown : 1) * dt;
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
