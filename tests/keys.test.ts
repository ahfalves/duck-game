import { describe, expect, it } from 'vitest';
import { listenToKeys } from '../src/game/keys';

function setup() {
  const page = new EventTarget();
  const keys = listenToKeys(page);
  const send = (type: 'keydown' | 'keyup', code: string) => {
    const event = Object.assign(new Event(type, { cancelable: true }), { code });
    page.dispatchEvent(event);
    return event;
  };
  return { page, keys, send };
}

describe('the keyboard', () => {
  it('keeps responding, press after press, to WASD and arrows', () => {
    const { keys, send } = setup();
    for (const [code, x, y] of [['KeyA', -1, 0], ['KeyD', 1, 0], ['ArrowUp', 0, -1], ['KeyS', 0, 1], ['KeyA', -1, 0]] as const) {
      send('keydown', code);
      expect(keys.move()).toEqual({ x, y });
      send('keyup', code);
      expect(keys.move()).toEqual({ x: 0, y: 0 });
    }
  });

  it('lets go of every key when the window loses focus', () => {
    const { page, keys, send } = setup();
    send('keydown', 'KeyD');
    page.dispatchEvent(new Event('blur'));
    expect(keys.move()).toEqual({ x: 0, y: 0 });
  });

  it('does not lose a Space tap shorter than a frame', () => {
    const { keys, send } = setup();
    send('keydown', 'Space');
    send('keyup', 'Space');
    expect(keys.takeFlight()).toBe(true);
    expect(keys.takeFlight()).toBe(false);
  });

  it('stops the page from scrolling on game keys only', () => {
    const { send } = setup();
    expect(send('keydown', 'ArrowDown').defaultPrevented).toBe(true);
    expect(send('keydown', 'F5').defaultPrevented).toBe(false);
  });
});
