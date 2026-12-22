/** Drawing order, back to front, and a small easing helper. */
export const DEPTH = {
  sky: 0,
  clouds: 1,
  land: 2,
  sails: 3,
  shadow: 10,
  /** Things on the ground add the y of their feet, so nearer ones cover farther ones. */
  ground: 100,
  goblins: 800,
  air: 900,
  feathers: 950,
  effects: 1000,
  foreground: 1050,
  hud: 1100,
  page: 1200,
};

/** Moves towards a goal at the same pace whatever the frame rate. */
export const ease = (from: number, to: number, pace: number, dt: number) => to + (from - to) * Math.exp(-pace * dt);

export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
