import { describe, expect, it } from 'vitest';
import { NEST } from '../src/sim/config';
import { spawnGoblin } from '../src/sim/goblins';
import { play, quietRun } from './helpers';

const inNest = (run: ReturnType<typeof quietRun>) => run.eggs.filter((e) => e.at === 'nest').length;

describe('stealing Golden Eggs', () => {
  it('starts with three eggs in the Nest', () => {
    expect(inNest(quietRun())).toBe(3);
  });

  it('turns a goblin that reaches the Nest into a Carrier flying up', () => {
    const run = quietRun();
    const goblin = spawnGoblin(run, NEST.x, NEST.y - 30);
    const events = play(run, 1);
    expect(events).toContainEqual({ type: 'eggTaken' });
    expect(inNest(run)).toBe(2);
    expect(goblin.egg).toBeDefined();
    expect(goblin.y).toBeLessThan(NEST.y - 20);
  });

  it('loses an egg that leaves the top of the screen', () => {
    const run = quietRun();
    spawnGoblin(run, NEST.x, NEST.y - 30);
    const events = play(run, 15);
    expect(events).toContainEqual({ type: 'eggLost' });
    expect(run.eggs.filter((e) => e.at === 'lost')).toHaveLength(1);
    expect(run.goblins).toHaveLength(0);
    expect(run.over).toBe(false);
  });

  it('ends the Run when all three eggs are lost, and then stands still', () => {
    const run = quietRun();
    for (let i = 0; i < 3; i++) spawnGoblin(run, NEST.x, NEST.y - 30 - i);
    const events = play(run, 15);
    expect(run.over).toBe(true);
    expect(events.filter((e) => e.type === 'gameOver')).toHaveLength(1);
    const x = run.goose.x;
    play(run, 1, { move: { x: 1, y: 0 } });
    expect(run.goose.x).toBe(x);
  });
});

describe('goblins with nothing to steal', () => {
  const emptyNest = () => {
    const run = quietRun();
    run.eggs.forEach((e, i) => (e.at = i ? 'lost' : 'goose'));
    run.goose = { x: 30, y: 480 };
    return run;
  };

  it('keep moving instead of standing on the empty Nest', () => {
    const run = emptyNest();
    const goblins = [spawnGoblin(run, NEST.x, NEST.y), spawnGoblin(run, NEST.x, NEST.y)];
    play(run, 5);
    const before = goblins.map((g) => g.x);
    play(run, 1);
    goblins.forEach((g, i) => expect(Math.abs(g.x - before[i])).toBeGreaterThan(5));
    expect(Math.hypot(goblins[0].x - goblins[1].x, goblins[0].y - goblins[1].y)).toBeGreaterThan(10);
  });

  it('go after an egg as soon as it is dropped, however far from the Nest', () => {
    const run = emptyNest();
    Object.assign(run.eggs[0], { at: 'falling', x: 340, y: 60, landY: 500 });
    run.goose = { x: 30, y: 600 };
    const goblin = spawnGoblin(run, NEST.x, NEST.y);
    play(run, 1);
    expect(goblin.x).toBeGreaterThan(NEST.x + 30);
    play(run, 5);
    expect(goblin.egg).toBe(run.eggs[0]);
  });
});
