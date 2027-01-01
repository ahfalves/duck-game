/** How much of the farm the window shows. Phones keep the portrait farm; a computer fills its window. */
import { WORLD } from '../sim/config';
import type { Field } from '../sim/run';

const MIDDLE = WORLD.width / 2;
const around = (width: number): Field => ({ left: MIDDLE - width / 2, right: MIDDLE + width / 2 });

const onComputer = !window.matchMedia('(pointer: coarse)').matches;
/** Ultrawide screens stop here, and the page carries the sunset on past the edges. */
const WIDEST = onComputer ? WORLD.height * 2.4 : WORLD.width;

/** All the farm that is painted, so that resizing the window only uncovers more of it. */
export const PAINTED = around(WIDEST);

export function visibleField(): Field {
  const width = (WORLD.height * window.innerWidth) / window.innerHeight;
  return around(Math.round(Math.min(WIDEST, Math.max(WORLD.width, width))));
}
