import { describe, expect, it } from 'vitest';
import { GOBLIN, WAVE } from '../src/sim/config';
import { spawnGoblin } from '../src/sim/goblins';
import { createRun } from '../src/sim/run';
import { startWave, waveMix } from '../src/sim/waves';
import { play, quietRun } from './helpers';

describe('Waves', () => {
  it('start at Wave 1 and each one is harder, with no last one', () => {
    expect(createRun().wave.number).toBe(1);
    for (let n = 1; n < 40; n++) {
      if (n % 5 === 0 || (n + 1) % 5 === 0) continue;
      const [now, next] = [waveMix(n), waveMix(n + 1)];
      expect(next.count).toBeGreaterThanOrEqual(now.count);
      expect(next.spawnEvery).toBeLessThanOrEqual(now.spawnEvery);
      expect(next.speed).toBeGreaterThanOrEqual(now.speed);
    }
    expect(waveMix(40).speed).toBeLessThanOrEqual(WAVE.fastest);
  });

  it('bring in Swift and then Armored Goblins, more of them later', () => {
    expect(waveMix(1)).toMatchObject({ swift: 0, armored: 0 });
    expect(waveMix(2).swift).toBeGreaterThan(0);
    expect(waveMix(3).armored).toBeGreaterThan(0);
    expect(waveMix(11).swift).toBeGreaterThan(waveMix(3).swift);
    expect(waveMix(11).armored).toBeGreaterThan(waveMix(3).armored);
  });

  it('give a short breather after the last goblin, then start the next', () => {
    const run = createRun({ random: () => 0.5 });
    run.wave.queue = [];
    const events = play(run, 0.5);
    expect(events).toContainEqual({ type: 'waveCleared' });
    expect(run.wave.number).toBe(1);
    expect(run.goblins).toHaveLength(0);
    const later = play(run, WAVE.breather);
    expect(later).toContainEqual({ type: 'waveStarted' });
    expect(run.wave.number).toBe(2);
  });

  it('are not over while a goblin is still about', () => {
    const run = createRun({ random: () => 0.5 });
    run.wave.queue = [];
    spawnGoblin(run, 20, 20);
    expect(play(run, 0.5)).not.toContainEqual({ type: 'waveCleared' });
  });
});

describe('Swift and Armored Goblins', () => {
  it('Swift Goblins come down faster than Regular ones, Armored slower', () => {
    const run = quietRun();
    const all = (['regular', 'swift', 'armored'] as const).map((kind, i) => spawnGoblin(run, 40 + i * 100, 0, kind));
    play(run, 1);
    const [regular, swift, armored] = all.map((g) => g.y);
    expect(swift).toBeGreaterThan(regular);
    expect(armored).toBeLessThan(regular);
  });

  it('an Armored Goblin takes several hits', () => {
    const run = quietRun();
    const goblin = spawnGoblin(run, run.goose.x, 100, 'armored');
    play(run, 1.2, { autoFire: true });
    expect(run.goblins).toContain(goblin);
    expect(goblin.hits).toBeLessThan(GOBLIN.armored.hits);
    play(run, 2, { autoFire: true });
    expect(run.goblins).toHaveLength(0);
  });

  it('an Armored Carrier drops its egg on the first hit and lives on', () => {
    const run = quietRun();
    const goblin = spawnGoblin(run, run.goose.x, 200, 'armored');
    goblin.egg = run.eggs[0];
    run.eggs[0].at = 'goblin';
    const events = play(run, 0.9, { autoFire: true });
    expect(events).toContainEqual({ type: 'eggDropped' });
    expect(run.goblins).toContain(goblin);
    expect(goblin.egg).toBeUndefined();
  });
});

describe('the Boss Goblin', () => {
  const bossRun = (wave = 5) => {
    const run = createRun({ random: () => 0.5, spawning: false });
    startWave(run, wave, []);
    return run;
  };
  const boss = (run: ReturnType<typeof bossRun>) => run.goblins.find((g) => g.kind === 'boss')!;

  it('arrives on every fifth Wave and only then, tougher each time', () => {
    expect([1, 4, 6, 9].every((n) => !boss(bossRun(n)))).toBe(true);
    expect([5, 10, 15].every((n) => !!boss(bossRun(n)))).toBe(true);
    expect(boss(bossRun(10)).hits).toBeGreaterThan(boss(bossRun(5)).hits);
  });

  it('stays in the sky, takes many hits and never takes an egg', () => {
    const run = bossRun();
    play(run, 20);
    expect(boss(run).y).toBeLessThan(200);
    expect(run.eggs.filter((e) => e.at === 'goblin' && boss(run).egg === e)).toHaveLength(0);
    expect(boss(run).hits).toBeGreaterThan(20);
  });

  it('throws rocks that Stun the goose', () => {
    const run = bossRun();
    const events = play(run, 10);
    expect(events).toContainEqual({ type: 'rockThrown' });
    expect(events).toContainEqual({ type: 'stunned' });
  });

  it('cannot Stun the goose with a rock during Flight', () => {
    const run = quietRun();
    run.flight.left = 1;
    run.rocks.push({ x: run.goose.x, y: run.goose.y, vx: 0, vy: 0 });
    expect(play(run, 0.5)).not.toContainEqual({ type: 'stunned' });
  });

  it('calls in Regular Goblins', () => {
    const run = bossRun();
    play(run, 12);
    expect(run.goblins.some((g) => g.kind === 'regular')).toBe(true);
  });

  it('can be defeated, which is announced', () => {
    const run = bossRun();
    const target = boss(run);
    Object.assign(target, { y: 130, hits: 1 });
    run.goose.x = target.x;
    const events = play(run, 1.5, { autoFire: true });
    expect(events).toContainEqual({ type: 'bossDown' });
    expect(boss(run)).toBeUndefined();
  });
});
