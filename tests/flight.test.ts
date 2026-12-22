import { describe, expect, it } from 'vitest';
import { FLIGHT, WORLD } from '../src/sim/config';
import { spawnGoblin } from '../src/sim/goblins';
import { play, quietRun } from './helpers';

const up = { move: { x: 0, y: -1 } };

describe('Flight', () => {
  it('lifts the goose off the ground and lands it again', () => {
    const run = quietRun();
    const events = play(run, 1 / 60, { flight: true });
    expect(events).toContainEqual({ type: 'flightStarted' });
    play(run, 1.5, up);
    expect(run.goose.y).toBeLessThan(WORLD.groundTop - 100);
    play(run, 1.5);
    expect(run.goose.y).toBeGreaterThanOrEqual(WORLD.groundTop);
    expect(run.flight.left).toBe(0);
  });

  it('has to recharge before it can be used again', () => {
    const run = quietRun();
    play(run, FLIGHT.lasts + 1, { flight: true });
    expect(run.flight.left).toBe(0);
    play(run, FLIGHT.recharge + 0.5);
    expect(play(run, 1 / 60, { flight: true })).toContainEqual({ type: 'flightStarted' });
  });

  it('catches a falling egg and returns it straight to the Nest', () => {
    const run = quietRun();
    Object.assign(run.eggs[0], { at: 'falling', x: 180, y: 300, landY: 500 });
    const events = play(run, 1, { flight: true, target: { x: 180, y: 360 } });
    expect(events).toContainEqual({ type: 'eggCaught' });
    expect(run.eggs[0].at).toBe('nest');
  });
});

describe('Stun', () => {
  it('stops the goose briefly when a goblin touches it, without taking health', () => {
    const run = quietRun();
    spawnGoblin(run, run.goose.x, run.goose.y);
    expect(play(run, 1 / 60)).toContainEqual({ type: 'stunned' });
    const x = run.goose.x;
    play(run, 0.5, { move: { x: 1, y: 0 }, autoFire: true });
    expect(run.goose.x).toBe(x);
    expect(run.feathers).toHaveLength(0);
    play(run, 1, { move: { x: 1, y: 0 } });
    expect(run.goose.x).toBeGreaterThan(x);
  });

  it('leaves the goose free most of the time, even with a goblin on top of it', () => {
    const run = quietRun();
    let stunned = 0;
    for (let frame = 0; frame < 600; frame++) {
      run.goblins = [];
      spawnGoblin(run, run.goose.x, run.goose.y);
      play(run, 1 / 60);
      if (run.stun.left > 0) stunned++;
    }
    expect(stunned).toBeGreaterThan(0);
    expect(stunned / 600).toBeLessThan(0.25);
  });

  it('cannot happen during Flight', () => {
    const run = quietRun();
    play(run, 1 / 60, { flight: true });
    spawnGoblin(run, run.goose.x, run.goose.y);
    expect(play(run, 0.5)).not.toContainEqual({ type: 'stunned' });
  });
});
