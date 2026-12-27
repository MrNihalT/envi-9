/** Survival tuning. Durations are simulation milliseconds, distances are scene units. */
export const GAME_CONFIG = {
  startingLives: 3,
  run: 3100,
  opening: 1300,
  spacing: 12,
  lane: 4.6,
  projectile: 640,
  impactGrace: 1450,
  attackGap: 1150,
  coverHits: { crate: 4, dumpster: 5, barrier: 6, car: 7 },
  policeCoverHp: 6,
  postX: 3.86,
  postZ: -7.65,
  alleyZ: -8.94,
  peekX: 1.38,
  flankX: 4.12,
  flankZ: -4.55,
  flankAdvance: 1.04,
  flankWarning: 350,
  rotationSpeed: 5.6,
  chainDamage: 2,
  chainInterrupt: 1350,
  burstGap: 170,
  crouchSpeed: 13,
  moveSpeed: 5,
  sprintSpeed: 8,
  peekDuration: 540,
  rewardEvery: 5,
  precision: 0.21,
  shieldScale: 0.5,
  comboSteps: [3, 5, 8],
  /** How far the Joker turns into a sidestep, in radians per unit of speed. */
  turnIntoMove: 0.033,
};
/** The simulation runs at a fixed rate. `jump`: a larger move than this in one step is a cut, not a movement. */
export const LOOP = { rate: 60, maxSteps: 6, jump: 1 };
/**
 * Points. Damage pays `perHp` for each hit point really taken off, times the combo multiplier; the rest are flat.
 * `extra` is for each further enemy in one shot. The last three are for clearing a street: always, without losing a
 * life, and with at least `sharpAt` of trigger pulls landing. The leaderboard locks above `max`.
 */
export const SCORE = { perHp: 50, bullseye: 75, extra: 150, clear: 500, unhurt: 250, sharp: 250, sharpAt: 0.8, max: 1_000_000 };
/** A fire, reload or weapon press that comes this early (ms) is remembered and done as soon as it can be. */
export const INPUT = { buffer: 150 };
/** Police take this much longer than civilians to react: the wait before a shot and the "!" both stretch. */
export const OFFICER = { reaction: 1.4 };
/** A leg wound keeps a goon down on one knee this long before they get up, limping, and fight on. */
export const WOUND = { stun: 1500 };
/** Scenery shot to pieces. */
export const DECOR = {
  points: 50,
  words: { banner: ["RIP!", "SHRED!"], shutter: ["CLANG!", "CRASH!"], neon: ["ZZT!", "FIZZ!"] },
} as const;
/**
 * Where the reticle may go (0-1): clear of the HUD strip and the screen edges. Touch shots reach `touchReach` CSS px
 * further (cover still blocks them), and a drag moves the reticle a little faster than the finger.
 */
export const AIM = { x: [0.03, 0.97], y: [0.1, 0.93], touchReach: 16, dragGain: 1.15 } as const;
export const WEAPONS = {
  pistol: {
    name: "Trick Revolver",
    capacity: 8,
    reserve: 48,
    reload: 850,
    delay: 245,
    damage: 2,
    reward: 3,
    bonus: [12, 12, 12, 12, 12, 12],
  },
  shotgun: { name: "Shotgun", capacity: 6, reserve: 18, reload: 1650, delay: 720, damage: 4, reward: 1, bonus: [1, 1, 2, 2, 3, 3] },
  burst: {
    name: "Jester Burst",
    capacity: 24,
    reserve: 72,
    reload: 1400,
    delay: 410,
    damage: 1,
    reward: 6,
    bonus: [12, 16, 20, 24, 28, 32],
  },
  /** Hold to scope: time slows while the trigger is held, and the round fires on release (or when the focus meter runs dry). */
  sniper: { name: "Long Laugh", capacity: 4, reserve: 12, reload: 1900, delay: 650, damage: 10, reward: 1, bonus: [2, 2, 3, 3, 4, 4] },
  /** Lobs a grenade at the aim point; it lands, then blows after GRENADE.fuse and hits everyone in range. */
  grenade: { name: "Gag Grenade", capacity: 3, reserve: 6, reload: 2100, delay: 800, damage: 6, reward: 1, bonus: [1, 1, 2, 2, 2, 3] },
};
/** Slow motion spends a focus meter of `hold` real ms; it refills at `refill` ms per ms of play out of the scope. */
export const SNIPER = { hold: 3000, timeScale: 0.25, refill: 0.5 };
export const GRENADE = { fuse: 3000, flight: 520, spin: 15, radius: 2.4, maxKills: 5 };
export const SHOTGUN = { maxKills: 3, radius: 1.75, range: 11 };
export const VOLLEY = { rounds: 3, interval: 88 };
export type Weapon = keyof typeof WEAPONS;
export const order = Object.keys(WEAPONS) as Weapon[];
export const comboMultiplier = (combo: number) => 1 + GAME_CONFIG.comboSteps.filter((step) => combo >= step).length;

export const CAST = {
  lookout: { hp: 2, speed: 0.8, shots: 0 },
  sneaky: { hp: 2, speed: 1.4, shots: 0 },
  showoff: { hp: 2, speed: 1, shots: 0 },
  patrol: { hp: 2, speed: 1, shots: 1 },
  scout: { hp: 2, speed: 1.6, shots: 1 },
  heavy: { hp: 5, speed: 0.8, shots: 2 },
  shield: { hp: 4, speed: 0.7, shots: 1 },
  elite: { hp: 10, speed: 1.25, shots: 3 },
};
export type EnemyKind = keyof typeof CAST;
type Wave = {
  title: string;
  sign: string;
  color: number;
  roster: EnemyKind[];
  active: number;
  spawn: number;
  exposure: number;
  warn: number;
  recover: number;
  travel: number;
};
export const WAVES: Wave[] = [
  {
    title: "The Beginning",
    sign: "GRIN CLUB",
    color: 0xa1f36b,
    roster: ["lookout", "showoff", "sneaky"],
    active: 1,
    spawn: 900,
    exposure: 5400,
    warn: 0,
    recover: 900,
    travel: 0.75,
  },
  {
    title: "City of Chaos",
    sign: "ACE IRON",
    color: 0xf6b96a,
    roster: ["sneaky", "lookout", "showoff", "sneaky", "lookout"],
    active: 2,
    spawn: 980,
    exposure: 3800,
    warn: 0,
    recover: 700,
    travel: 1.2,
  },
  {
    title: "First Response",
    sign: "NIGHT MARKET",
    color: 0xc18bf2,
    roster: ["patrol", "patrol", "scout"],
    active: 2,
    spawn: 1900,
    exposure: 1950,
    warn: 1650,
    recover: 2100,
    travel: 0.55,
  },
  {
    title: "Crossfire",
    sign: "RAIN CHECK",
    color: 0x81ccff,
    roster: ["scout", "patrol", "scout", "patrol", "heavy"],
    active: 3,
    spawn: 1450,
    exposure: 1550,
    warn: 1350,
    recover: 1650,
    travel: 0.86,
  },
  {
    title: "Tactical Pursuit",
    sign: "LOCKDOWN",
    color: 0xfa6a76,
    roster: ["shield", "scout", "heavy", "patrol", "shield", "heavy"],
    active: 3,
    spawn: 1180,
    exposure: 1270,
    warn: 1150,
    recover: 1500,
    travel: 1,
  },
  {
    title: "Heavy Company",
    sign: "LAST CALL",
    color: 0xf6b96a,
    roster: ["heavy", "shield", "scout", "elite", "heavy", "scout"],
    active: 3,
    spawn: 1050,
    exposure: 1050,
    warn: 1000,
    recover: 1300,
    travel: 1.1,
  },
];
// Keep coordinates bounded by rebasing the street behind the camera.
export const streetZ = (index: number) => (WAVES.length - 1 - Math.min(index, 2)) * GAME_CONFIG.spacing;
export function survivalWave(index: number): Wave {
  if (index < WAVES.length) return WAVES[index];
  const extra = index - WAVES.length;
  const base = WAVES[WAVES.length - 1];
  const reinforcements: EnemyKind[] = ["patrol", "scout", "shield", "heavy", "elite"];
  const roster = Array.from({ length: Math.min(16, 7 + Math.floor(extra / 2)) }, (_, i) =>
    i === 0 ? "scout" : i === 1 ? "heavy" : i === 2 ? "shield" : reinforcements[(i + extra) % reinforcements.length],
  );
  return {
    ...base,
    title: ["Hot Pursuit", "No Quarter", "Night Watch", "Overtime"][extra % 4],
    roster,
    spawn: Math.max(690, 1000 - extra * 30),
    warn: Math.max(750, 980 - extra * 20),
    exposure: Math.max(680, 1020 - extra * 35),
    recover: Math.max(850, 1250 - extra * 40),
  };
}

export type CarStyle = "sedan" | "hatch" | "coupe" | "van";

/**
 * One abandoned car. Paint values give each car its own finish: `wear` adds scratches, `rust` adds corrosion,
 * `gloss` is the clear-coat (0 matte primer … 1 polished).
 */
export type CarSpec = {
  id: string;
  style: CarStyle;
  length: number;
  color: number;
  trim: number;
  gloss: number;
  metal: number;
  wear: number;
  rust: number;
  /** Landscape placement: one row across the street. */
  x: number;
  z: number;
  angle: number;
  /** Portrait placement: two staggered rows, so every car fits a phone screen without panning. */
  portrait: { x: number; z: number; angle: number };
  chrome: boolean;
  tag?: string;
};

/** Cars across the street, left to right. Each is cover with its own spawn points. */
export const CARS: CarSpec[] = [
  {
    id: "car_01",
    style: "sedan",
    length: 3.9,
    color: 0x3c5a33,
    trim: 0x23361f,
    gloss: 0.55,
    metal: 0.45,
    wear: 0.5,
    rust: 0.15,
    x: -8.4,
    z: -10.2,
    angle: 0.08,
    portrait: { x: -3.4, z: -7.7, angle: 0.05 },
    chrome: true,
  },
  {
    id: "car_02",
    style: "coupe",
    length: 4.2,
    color: 0x4b1a7a,
    trim: 0x2a0d47,
    gloss: 0.8,
    metal: 0.55,
    wear: 0.25,
    rust: 0,
    x: -2.8,
    z: -10.8,
    angle: -0.04,
    portrait: { x: -3, z: -12.6, angle: -0.04 },
    chrome: true,
    tag: "HA HA",
  },
  {
    id: "car_03",
    style: "hatch",
    length: 3.8,
    color: 0x8a2a28,
    trim: 0x5c1a19,
    gloss: 0.3,
    metal: 0.25,
    wear: 0.75,
    rust: 0.45,
    x: 2.8,
    z: -10.3,
    angle: 0.06,
    portrait: { x: 3.25, z: -12.3, angle: 0.05 },
    chrome: false,
  },
  {
    id: "car_04",
    style: "van",
    length: 4.1,
    color: 0x5e6168,
    trim: 0x3c3e44,
    gloss: 0.12,
    metal: 0.2,
    wear: 0.6,
    rust: 0.7,
    x: 8.4,
    z: -10.9,
    angle: -0.08,
    portrait: { x: 3.45, z: -7.9, angle: -0.06 },
    chrome: false,
  },
];

export const BURST_WORDS = ["BANG!", "POW!", "HA!", "WHAM!", "BOOM!", "ZAP!"];
export const PALETTE = {
  deepPurple: 0x422451,
  purple: 0xa88bcc,
  lightPurple: 0xc18bf2,
  toxic: 0x1da11f,
  neon: 0xa1f36b,
  red: 0xe3102b,
  white: 0xf5f5f5,
  ink: 0x0d0d0d,
} as const;
