import type { Run } from './types';

export function newEggs(): Run['eggs'] {
  return [0, 1, 2].map((id) => ({ id, at: 'nest' as const, x: 0, y: 0 }));
}

export const eggsInNest = (run: Run) => run.eggs.filter((e) => e.at === 'nest');
