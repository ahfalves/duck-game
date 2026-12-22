import { describe, expect, it } from 'vitest';
import { WORLD } from '../src/sim/config';
import { play, quietRun } from './helpers';

describe('walking the Golden Goose', () => {
  it('walks in the direction of the keys', () => {
    const run = quietRun();
    const from = run.goose.x;
    play(run, 0.5, { move: { x: 1, y: 0 } });
    expect(run.goose.x).toBeGreaterThan(from + 50);
  });

  it('walks to a dragged target and stops there', () => {
    const run = quietRun();
    play(run, 2, { target: { x: 60, y: 560 } });
    expect(run.goose.x).toBeCloseTo(60, 0);
    expect(run.goose.y).toBeCloseTo(560, 0);
  });

  it('stays on the ground and inside the screen', () => {
    const run = quietRun();
    play(run, 5, { move: { x: -1, y: -1 } });
    expect(run.goose.x).toBe(WORLD.margin);
    expect(run.goose.y).toBe(WORLD.groundTop);
    play(run, 5, { move: { x: 1, y: 1 } });
    expect(run.goose.x).toBe(WORLD.width - WORLD.margin);
    expect(run.goose.y).toBe(WORLD.groundBottom);
  });
});
