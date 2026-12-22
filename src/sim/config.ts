/** Every tunable number of a Run, in world units and seconds. */
export const WORLD = { width: 360, height: 640, margin: 20, groundTop: 470, groundBottom: 610 } as const;

export const GOOSE = { speed: 190 };

export const GOBLIN = { speed: 55, radius: 16, spawnEvery: 1.8, fastestSpawnEvery: 0.7, spawnRamp: 0.97 };

export const FEATHER = { speed: 420, every: 0.35, radius: 6 };

export const NEST = { x: WORLD.width / 2, y: 585 };

export const EGG = { fallSpeed: 220, landsAt: 500, pickUpReach: 28, nestReach: 30, carrySlowdown: 0.6 };

export const FLIGHT = { lasts: 2, recharge: 6, speedUp: 1.6, ceiling: 40, landingSpeed: 500, catchReach: 32 };

export const STUN = { lasts: 0.5, immunity: 2, reach: 26 };
