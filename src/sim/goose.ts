import { EGG, FLIGHT, GOOSE, ROCK, STUN, WORLD } from './config';
import type { Intent, Point, Run, RunEvent } from './types';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const airborne = (run: Run) => run.flight.left > 0 || run.goose.y < WORLD.groundTop;

export function updateFlight(run: Run, intent: Intent, dt: number, events: RunEvent[]) {
  const { flight } = run;
  if (flight.left > 0) {
    flight.left = Math.max(0, flight.left - dt);
    return;
  }
  flight.recharge = Math.max(0, flight.recharge - dt);
  if (intent.flight && flight.recharge === 0 && run.stun.left === 0 && !airborne(run)) {
    flight.left = FLIGHT.lasts;
    flight.recharge = FLIGHT.recharge;
    events.push({ type: 'flightStarted' });
  }
}

export function updateStun(run: Run, dt: number, events: RunEvent[]) {
  const { stun, goose } = run;
  if (stun.left > 0) {
    stun.left = Math.max(0, stun.left - dt);
    if (stun.left === 0) stun.immune = STUN.immunity;
  } else if (stun.immune > 0) {
    stun.immune = Math.max(0, stun.immune - dt);
  } else if (!airborne(run)) {
    const near = (p: Point, reach: number) => Math.hypot(p.x - goose.x, p.y - goose.y) < reach;
    const rock = run.rocks.findIndex((r) => near(r, STUN.reach + ROCK.radius));
    if (rock >= 0) run.rocks.splice(rock, 1);
    else if (!run.goblins.some((g) => near(g, STUN.reach))) return;
    stun.left = STUN.lasts;
    events.push({ type: 'stunned' });
  }
}

export function moveGoose(run: Run, intent: Intent, dt: number) {
  const { goose } = run;
  const laden = run.eggs.some((e) => e.at === 'goose');
  const flying = run.flight.left > 0;
  const reach = GOOSE.speed * (laden ? EGG.carrySlowdown : 1) * (flying ? FLIGHT.speedUp : 1) * dt;
  // After a Flight the goose drops back to the ground before it can walk again.
  const landing = !flying && goose.y < WORLD.groundTop;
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
  goose.x = clamp(goose.x + dx, run.field.left + WORLD.margin, run.field.right - WORLD.margin);
  goose.y = landing
    ? Math.min(WORLD.groundTop, goose.y + FLIGHT.landingSpeed * dt)
    : clamp(goose.y + dy, flying ? FLIGHT.ceiling : WORLD.groundTop, WORLD.groundBottom);
}
