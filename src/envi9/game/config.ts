/** Tunable rules for "Joker's Last Laugh". Times are milliseconds unless noted. */
export const GAME_CONFIG = {
  roundDuration: 60_000,
  startingLives: 3,
  spawnIntervalMin: 850,
  spawnIntervalMax: 1650,
  /** Exposure of a Lookout at level 0; other types scale this. */
  baseExposureDuration: 1700,
  minimumExposureDuration: 650,
  difficultyIncreaseInterval: 10_000,
  /** Highest difficulty level (levels start at 0). */
  maxLevel: 5,
  emergeDuration: 220,
  retreatDuration: 200,
  /** A spawn point rests this long after use. */
  spawnCooldown: 700,
  /** Shots that land just after an enemy starts retreating show "TOO SLOW!". */
  closeCallWindow: 160,
  /** Inner fraction of a hitbox (each axis) that counts as a perfect shot. */
  perfectZone: .34,
  comboBonus: 50,
  perfectBonus: 100,
  timerWarning: 10_000,
} as const;

/**
 * The Joker's second gun. A blast hits every exposed goon whose centre is within `radius` world units of the
 * aim line (up to `maxKills`, nearest first), as long as a car isn't in the way. Shells are limited per round;
 * one comes back every `refillEvery` ms of play while the gun is below `shells`.
 */
export const SHOTGUN = {
  shells: 6,
  refillEvery: 30_000,
  maxKills: 3,
  radius: 3,
  /** Pump time between blasts. */
  cooldown: 650,
  /** Extra points for each goon after the first in one blast. */
  multiKillBonus: 150,
} as const;

export type Weapon = "pistol" | "shotgun";

export type EnemyKind = "lookout" | "sneaky" | "showoff";

export type EnemyType = {
  kind: EnemyKind;
  label: string;
  points: number;
  /** Multiplies the level's exposure time. */
  exposure: number;
  /** Relative chance to be picked once unlocked. */
  weight: number;
  /** First difficulty level at which this type appears. */
  unlockLevel: number;
  /** Times it may duck and reappear elsewhere before an escape costs a life. */
  hops: number;
};

export const ENEMY_TYPES: Record<EnemyKind, EnemyType> = {
  lookout: { kind: "lookout", label: "Lookout", points: 100, exposure: 1, weight: 6, unlockLevel: 0, hops: 0 },
  sneaky: { kind: "sneaky", label: "Sneaky One", points: 200, exposure: .62, weight: 3, unlockLevel: 1, hops: 1 },
  showoff: { kind: "showoff", label: "Show-off", points: 300, exposure: 1.25, weight: 1.4, unlockLevel: 2, hops: 0 },
};

/** Combo multiplier for a run of consecutive hits. */
export const comboMultiplier = (combo: number) => (combo >= 8 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1);

/** How many enemies may be out at once, by level. */
export const maxActiveEnemies = (level: number) => (level >= 4 ? 3 : level >= 2 ? 2 : 1);

export type CarStyle = "sedan" | "hatch" | "coupe" | "van";

/**
 * One abandoned car. Paint values give each car its own finish: `wear` adds scratches, `rust` adds corrosion,
 * `gloss` is the clear-coat (0 matte primer … 1 polished).
 */
export type CarSpec = {
  id: string; style: CarStyle; length: number;
  color: number; trim: number; gloss: number; metal: number; wear: number; rust: number;
  /** Landscape placement: one row across the street. */
  x: number; z: number; angle: number;
  /** Portrait placement: two staggered rows, so every car fits a phone screen without panning. */
  portrait: { x: number; z: number; angle: number };
  chrome: boolean; tag?: string;
};

/** Cars across the street, left to right. Each is cover with its own spawn points. */
export const CARS: CarSpec[] = [
  { id: "car_01", style: "sedan", length: 3.9, color: 0x3c5a33, trim: 0x23361f, gloss: .55, metal: .45, wear: .5, rust: .15, x: -8.4, z: -10.2, angle: .08, portrait: { x: -3.4, z: -7.7, angle: .05 }, chrome: true },
  { id: "car_02", style: "coupe", length: 4.2, color: 0x4b1a7a, trim: 0x2a0d47, gloss: .8, metal: .55, wear: .25, rust: 0, x: -2.8, z: -10.8, angle: -.04, portrait: { x: -3, z: -12.6, angle: -.04 }, chrome: true, tag: "HA HA" },
  { id: "car_03", style: "hatch", length: 3.8, color: 0x8a2a28, trim: 0x5c1a19, gloss: .3, metal: .25, wear: .75, rust: .45, x: 2.8, z: -10.3, angle: .06, portrait: { x: 3.25, z: -12.3, angle: .05 }, chrome: false },
  { id: "car_04", style: "van", length: 4.1, color: 0x5e6168, trim: 0x3c3e44, gloss: .12, metal: .2, wear: .6, rust: .7, x: 8.4, z: -10.9, angle: -.08, portrait: { x: 3.45, z: -7.9, angle: -.06 }, chrome: false },
];

export type SpawnMode = "rise" | "left" | "right";

export type SpawnSpec = { id: string; car: number; mode: SpawnMode; /** offset along the car, -1 left end … 1 right end */ along: number; unlockLevel: number };

/** Data-driven spawn points; harder levels unlock more of them. */
export const SPAWNS: SpawnSpec[] = [
  { id: "car_01_roof", car: 0, mode: "rise", along: .1, unlockLevel: 0 },
  { id: "car_02_roof", car: 1, mode: "rise", along: -.15, unlockLevel: 0 },
  { id: "car_03_roof", car: 2, mode: "rise", along: .15, unlockLevel: 0 },
  { id: "car_04_roof", car: 3, mode: "rise", along: 0, unlockLevel: 1 },
  { id: "car_01_right", car: 0, mode: "right", along: 1, unlockLevel: 1 },
  { id: "car_02_left", car: 1, mode: "left", along: -1, unlockLevel: 2 },
  { id: "car_03_left", car: 2, mode: "left", along: -1, unlockLevel: 2 },
  { id: "car_04_left", car: 3, mode: "left", along: -1, unlockLevel: 3 },
  { id: "car_02_right", car: 1, mode: "right", along: 1, unlockLevel: 3 },
];

export const BURST_WORDS = ["BANG!", "POW!", "HA!", "WHAM!", "BOOM!", "ZAP!"];
export const PALETTE = {
  deepPurple: 0x4b1a7a, purple: 0xab5dee, lightPurple: 0xbe80ff,
  toxic: 0x1da11f, neon: 0x1ddd33, red: 0xe3102b, white: 0xf5f5f5, ink: 0x0d0d0d,
} as const;
