import { describe, expect, it } from 'vitest';
import { NEST, WORLD } from '../src/sim/config';
import { spawnGoblin } from '../src/sim/goblins';
import { play, quietRun } from './helpers';

/** A Run in which a Carrier has just been shot down at (x, y). */
function dropped(x: number, y: number) {
  const run = quietRun();
  const goblin = spawnGoblin(run, x, y);
  goblin.egg = run.eggs[0];
  run.eggs[0].at = 'goblin';
  run.goose.x = 30;
  run.goose.y = 600;
  run.feathers.push({ x, y, vx: 0, vy: 0 });
  const events = play(run, 1 / 60);
  return { run, egg: run.eggs[0], events };
}

describe('recovering a Fallen Egg', () => {
  it('drops from a hit Carrier and lands on the ground unbroken', () => {
    const { run, egg, events } = dropped(100, 200);
    expect(events).toContainEqual({ type: 'eggDropped' });
    play(run, 3);
    expect(egg.at).toBe('fallen');
    expect(egg.y).toBeGreaterThanOrEqual(WORLD.groundTop);
  });

  it('is carried back to the Nest by the goose, moving slower', () => {
    const { run, egg } = dropped(100, 520);
    play(run, 2, { target: { x: egg.x, y: egg.y } });
    expect(egg.at).toBe('goose');
    const from = run.goose.x;
    play(run, 0.5, { move: { x: 1, y: 0 } });
    expect(run.goose.x - from).toBeLessThan(70);
    const events = play(run, 4, { target: NEST });
    expect(events).toContainEqual({ type: 'eggRecovered' });
    expect(egg.at).toBe('nest');
  });

  it('is carried one at a time', () => {
    const { run, egg } = dropped(100, 520);
    run.eggs[1].at = 'goose';
    play(run, 2, { target: { x: egg.x, y: egg.y } });
    expect(egg.at).toBe('fallen');
  });

  it('can be stolen again from the ground', () => {
    const { run, egg } = dropped(100, 520);
    spawnGoblin(run, 100, 490);
    const events = play(run, 1);
    expect(events).toContainEqual({ type: 'eggTaken' });
    expect(egg.at).toBe('goblin');
  });
});
