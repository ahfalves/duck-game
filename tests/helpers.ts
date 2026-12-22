import { createRun, step, type Intent, type Run, type RunEvent } from '../src/sim/run';

/** A Run with no goblins arriving on their own, so each test places its own. */
export const quietRun = (): Run => createRun({ random: () => 0.5, spawning: false });

export const idle: Intent = {};

/** Advance time in frame-sized steps and collect what happened. */
export function play(run: Run, seconds: number, intent: Intent = idle): RunEvent[] {
  const events: RunEvent[] = [];
  for (let i = 0; i < Math.round(seconds * 60); i++) events.push(...step(run, intent, 1 / 60));
  return events;
}
