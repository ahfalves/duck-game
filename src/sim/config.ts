/** Every tunable number of a Run, in world units and seconds. */
export const WORLD = { width: 360, height: 640, margin: 20, groundTop: 470, groundBottom: 610 } as const;

export const GOOSE = { speed: 190 };

/** `speed` is a multiple of GOBLIN.speed; `hits` is how many Golden Feathers it takes. */
export const GOBLIN = {
  speed: 55,
  regular: { radius: 16, speed: 1, hits: 1 },
  swift: { radius: 13, speed: 1.7, hits: 1 },
  armored: { radius: 19, speed: 0.65, hits: 3 },
};

/** Difficulty: how Waves grow. */
export const WAVE = {
  breather: 3,
  first: 5,
  more: 2,
  most: 60,
  spawnEvery: 1.8,
  spawnRamp: 0.9,
  fastestSpawnEvery: 0.4,
  speedRamp: 0.07,
  fastest: 2.5,
  swiftFrom: 2,
  armoredFrom: 3,
  bossEvery: 5,
};

export const BOSS = {
  radius: 38,
  hits: 24,
  moreHits: 12,
  /** Where it hovers, and how fast it gets there and sways. */
  height: 140,
  speed: 55,
  /** How far to each side of the Nest it sways. */
  roam: 220,
  throwEvery: 2.4,
  fastestThrowEvery: 1.2,
  callEvery: 6,
  calls: 2,
  /** It calls no more goblins while this many are about. */
  crowd: 7,
};

/** Goblins with nothing to steal pace this far to each side of the Nest. */
export const PROWL = { range: 120, speed: 0.7 };

export const ROCK = { speed: 220, radius: 9 };

export const FEATHER = { speed: 420, every: 0.35, radius: 6 };

export const NEST = { x: WORLD.width / 2, y: 585 };

export const EGG = { fallSpeed: 220, landsAt: 500, pickUpReach: 28, nestReach: 30, carrySlowdown: 0.6 };

export const FLIGHT = { lasts: 2, recharge: 6, speedUp: 1.6, ceiling: 40, landingSpeed: 500, catchReach: 32 };

export const STUN = { lasts: 0.5, immunity: 2, reach: 26 };
