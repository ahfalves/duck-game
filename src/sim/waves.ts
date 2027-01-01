import { BOSS, WAVE, WORLD } from './config';
import { spawnGoblin } from './goblins';
import type { GoblinKind, Run, RunEvent } from './types';

export const isBossWave = (n: number) => n % WAVE.bossEvery === 0;

export const bossHits = (n: number) => BOSS.hits + BOSS.moreHits * (n / WAVE.bossEvery - 1);

/** How hard Wave `n` is. A Boss Wave brings only the Boss and whoever it calls in. */
export function waveMix(n: number) {
  const step = n - 1;
  const count = isBossWave(n) ? 0 : Math.min(WAVE.most, WAVE.first + WAVE.more * step);
  const share = (from: number, start: number, more: number, most: number) =>
    n < from ? 0 : Math.max(1, Math.round(count * Math.min(most, start + more * (n - from))));
  return {
    count,
    swift: count && share(WAVE.swiftFrom, 0.15, 0.04, 0.35),
    armored: count && share(WAVE.armoredFrom, 0.1, 0.03, 0.3),
    spawnEvery: Math.max(WAVE.fastestSpawnEvery, WAVE.spawnEvery * WAVE.spawnRamp ** step),
    speed: Math.min(WAVE.fastest, 1 + WAVE.speedRamp * step),
  };
}

/** The goblins of a Wave, in a shuffled order. */
function lineUp(n: number, random: () => number): GoblinKind[] {
  const { count, swift, armored } = waveMix(n);
  const kinds: GoblinKind[] = Array.from({ length: count }, (_, i) => (i < swift ? 'swift' : i < swift + armored ? 'armored' : 'regular'));
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return kinds;
}

export function startWave(run: Run, n: number, events: RunEvent[]) {
  run.wave = { number: n, queue: lineUp(n, run.random), rest: 0 };
  run.spawnIn = 1;
  events.push({ type: 'waveStarted' });
  if (!isBossWave(n)) return;
  const boss = spawnGoblin(run, WORLD.width / 2, -BOSS.radius, 'boss');
  boss.hits = bossHits(n);
  events.push({ type: 'bossArrived' });
}

/** Sends in the goblins of the Wave, and moves on once they are all gone. */
export function runWave(run: Run, dt: number, events: RunEvent[]) {
  if (!run.spawning) return;
  const { wave } = run;
  if (wave.rest > 0) {
    wave.rest = Math.max(0, wave.rest - dt);
    if (wave.rest === 0) startWave(run, wave.number + 1, events);
  } else if (wave.queue.length) {
    run.spawnIn -= dt;
    if (run.spawnIn > 0) return;
    const { left, right } = run.field;
    const x = left + WORLD.margin + run.random() * (right - left - 2 * WORLD.margin);
    const kind = wave.queue.shift()!;
    spawnGoblin(run, x, -16, kind);
    run.spawnIn = waveMix(wave.number).spawnEvery;
  } else if (!run.goblins.length) {
    wave.rest = WAVE.breather;
    events.push({ type: 'waveCleared' });
  }
}
