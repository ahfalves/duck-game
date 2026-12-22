import { describe, expect, it } from 'vitest';
import { createRun } from '../src/sim/run';
import { spawnGoblin } from '../src/sim/goblins';
import { play, quietRun } from './helpers';

describe('Regular Goblins', () => {
  it('appear at the top and come down', () => {
    const run = createRun({ random: () => 0.5 });
    play(run, 2);
    expect(run.goblins.length).toBeGreaterThan(0);
    const goblin = run.goblins[0];
    const from = goblin.y;
    play(run, 1);
    expect(goblin.y).toBeGreaterThan(from);
  });
});

describe('Golden Feathers', () => {
  it('fly where the mouse aims and defeat a goblin', () => {
    const run = quietRun();
    spawnGoblin(run, 60, 100);
    const events = play(run, 1.5, { aim: { x: 75, y: 160 }, shoot: true });
    expect(events).toContainEqual({ type: 'goblinHit' });
    expect(run.goblins).toHaveLength(0);
  });

  it('fire by themselves straight up on phones, so the goose has to line up', () => {
    const run = quietRun();
    spawnGoblin(run, 320, 100);
    play(run, 1.5, { autoFire: true });
    expect(run.goblins).toHaveLength(1);
    expect(run.feathers.length).toBeGreaterThan(0);
    expect(run.feathers.every((f) => f.x === run.goose.x)).toBe(true);
    spawnGoblin(run, run.goose.x, 100);
    play(run, 1.5, { autoFire: true });
    expect(run.goblins).toHaveLength(1);
  });

  it('are not fired when the player is not shooting', () => {
    const run = quietRun();
    spawnGoblin(run, 180, 100);
    play(run, 1);
    expect(run.feathers).toHaveLength(0);
    expect(run.goblins).toHaveLength(1);
  });
});
