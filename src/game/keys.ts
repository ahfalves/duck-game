/**
 * The keyboard, read straight from the page by physical key (event.code), so it
 * does not depend on the keyboard layout, an input method or Phaser's key queue.
 */
import type { Point } from '../sim/run';

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const GAME_KEYS = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, 'Space']);

export function listenToKeys(page: EventTarget) {
  const held = new Set<string>();
  let tapped = false;

  page.addEventListener('keydown', (event) => {
    const { code } = event as KeyboardEvent;
    if (!GAME_KEYS.has(code)) return;
    event.preventDefault();
    held.add(code);
    if (code === 'Space') tapped = true;
  });
  page.addEventListener('keyup', (event) => held.delete((event as KeyboardEvent).code));
  // A key released while the page is not focused never sends keyup.
  page.addEventListener('blur', () => held.clear());

  const any = (codes: string[]) => Number(codes.some((c) => held.has(c)));

  return {
    move: (): Point => ({ x: any(RIGHT) - any(LEFT), y: any(DOWN) - any(UP) }),
    /** Whether Flight is asked for, including a tap since the last call. */
    takeFlight() {
      const asked = tapped || held.has('Space');
      tapped = false;
      return asked;
    },
  };
}
