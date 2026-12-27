/** Survival tuning. Durations are simulation milliseconds, distances are scene units. */
export const GAME_CONFIG = {
  startingLives: 3,
  run: 3100,
  opening: 1300,
  spacing: 12,
  lane: 4.6,
  projectile: 640,
  impactGrace: 1450,
  /** Two attacks never start closer together than this. */
  attackSpacing: 600,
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
  peekDuration: 540,
  rewardEvery: 5,
  precision: 0.21,
  shieldScale: 0.5,
  comboSteps: [3, 5, 8],
};
/**
 * The Joker's footwork: top speed, how fast he gets there and how fast he brakes (units per second, and per second
 * squared). One position over takes about 0.93 s walking and 0.58 s sprinting. `turn`: how far his hips face the way
 * he goes, in radians.
 */
export const MOVES = {
  walk: { speed: 6, start: 60, brake: 24, turn: 0.55 },
  sprint: { speed: 10, start: 110, brake: 62, turn: 1.15 },
};
/**
 * Strides, driven by distance covered. `reach`: how far a foot lands ahead of the hip; `duty`: the share of a cycle it
 * spends on the ground (under a half, he leaves the ground between steps).
 */
export type GaitStyle = { reach: number; duty: number };
export const GAITS = {
  walk: { reach: 0.5, duty: 0.46 },
  sprint: { reach: 0.66, duty: 0.34 },
  officer: { reach: 0.46, duty: 0.4 },
  limp: { reach: 0.3, duty: 0.52 },
} satisfies Record<string, GaitStyle>;
/** `still`: slower than this is standing. `settle`: how quickly the legs come together. `lift`, `dip`: foot and hip height. */
export const GAIT = { still: 0.35, settle: 16, lift: 0.12, dip: 0.4 };
/** Poses that only show: none of these moves a hitbox, the Joker's position or where a shot leaves from. */
export const POSE = {
  /** Lean per unit of speed gained or lost lately, and how long "lately" is (a damping rate). */
  lean: 0.035,
  leanRate: 7,
  /** Sliding into cover: ms, and how far back he starts. */
  slide: { time: 280, back: 0.42, lean: 0.3 },
  /** The dip before he stands up to shoot. */
  ready: { time: 150, dip: 0.09 },
  peekLean: 0.24,
  /** How far a hit knocks a body off its line (radians), and how fast it comes back. */
  shove: 0.34,
  shoveRate: 6,
};
/** The three ways an enemy goes down, chosen by what hit them and from which side. */
export const FALLS = {
  /** Spins off towards the side away from the shot. */
  spin: { tilt: 1.35, back: -0.25, twist: 1.5, slide: 0.25 },
  /** Thrown flat on their back: shotgun, rifle and grenade. */
  thrown: { tilt: 0, back: -1.5, twist: 0, slide: 1.1 },
  /** Folds forward: a last shot to the legs. */
  fold: { tilt: 0.15, back: 1.4, twist: 0, slide: -0.15 },
};
/** Where the Joker's shots start from, relative to him: his shoulder, then `reach` towards the target (WEAPONS). */
export const SHOULDER = { x: 0.26, y: 1.85, z: 0.02, duck: 0.83 };
/** The same for an officer with his gun up. */
export const OFFICER_MUZZLE = { x: 0.37, y: 1.75, z: 1 };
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
/**
 * `kick` is how each gun feels: how far it slides back and flips up, how hard it pushes his body, and how long that
 * takes to settle (`time`, ms); then how far the view tips up and jolts back, and how long that takes (`settle`, ms).
 */
export const WEAPONS = {
  pistol: {
    name: "Trick Revolver",
    capacity: 8,
    reserve: 48,
    reload: 850,
    delay: 245,
    damage: 2,
    reach: 1.27,
    kick: { slide: 0.09, flip: 0.42, body: 0.04, time: 70, camera: 0.022, jolt: 0.02, settle: 60 },
    reward: 2,
    bonus: [10, 10, 11, 11, 11, 11],
  },
  shotgun: { name: "Shotgun", capacity: 6, reserve: 18, reload: 1650, delay: 720, damage: 4, reach: 1.6, kick: { slide: 0.2, flip: 0.5, body: 0.15, time: 150, camera: 0.075, jolt: 0.09, settle: 105 }, reward: 1, bonus: [0, 1, 1, 1, 1, 2] },
  burst: {
    name: "Jester Burst",
    capacity: 24,
    reserve: 72,
    reload: 1400,
    delay: 410,
    damage: 1,
    reach: 1.25,
    kick: { slide: 0.06, flip: 0.14, body: 0.025, time: 45, camera: 0.012, jolt: 0.03, settle: 40 },
    reward: 3,
    bonus: [6, 6, 9, 9, 9, 12],
  },
  /** Hold to scope: time slows while the trigger is held, and the round fires on release (or when the focus meter runs dry). */
  sniper: { name: "Long Laugh", capacity: 4, reserve: 12, reload: 1900, delay: 650, damage: 10, reach: 1.92, kick: { slide: 0.3, flip: 0.24, body: 0.12, time: 240, camera: 0.06, jolt: 0.05, settle: 190 }, reward: 1, bonus: [0, 1, 1, 1, 1, 1] },
  /** Lobs a grenade at the aim point; it lands, then blows after GRENADE.fuse and hits everyone in range. */
  grenade: { name: "Gag Grenade", capacity: 3, reserve: 6, reload: 2100, delay: 800, damage: 6, reach: 1.23, kick: { slide: 0.13, flip: 0.4, body: 0.1, time: 190, camera: 0.03, jolt: 0.07, settle: 130 }, reward: 1, bonus: [0, 0, 1, 1, 1, 1] },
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
  /** Officers who may attack at the same time. */
  attackers: number;
  /** How long after one officer's warning ends before the next may raise his gun. */
  gap: number;
  spawn: number;
  exposure: number;
  warn: number;
  recover: number;
};
export const WAVES: Wave[] = [
  {
    title: "The Beginning",
    sign: "GRIN CLUB",
    color: 0xa1f36b,
    roster: ["lookout", "showoff", "sneaky"],
    active: 1,
    attackers: 1,
    gap: 1150,
    spawn: 900,
    exposure: 5400,
    warn: 0,
    recover: 900,
  },
  {
    title: "City of Chaos",
    sign: "ACE IRON",
    color: 0xf6b96a,
    roster: ["sneaky", "lookout", "showoff", "sneaky", "lookout"],
    active: 2,
    attackers: 1,
    gap: 1150,
    spawn: 980,
    exposure: 3800,
    warn: 0,
    recover: 700,
  },
  {
    title: "First Response",
    sign: "NIGHT MARKET",
    color: 0xc18bf2,
    roster: ["patrol", "patrol", "scout"],
    active: 2,
    attackers: 1,
    gap: 850,
    spawn: 1500,
    exposure: 1750,
    warn: 1650,
    recover: 1500,
  },
  {
    title: "Crossfire",
    sign: "RAIN CHECK",
    color: 0x81ccff,
    roster: ["scout", "patrol", "scout", "patrol", "heavy"],
    active: 3,
    attackers: 1,
    gap: 500,
    spawn: 1250,
    exposure: 1200,
    warn: 1250,
    recover: 1150,
  },
  {
    title: "Tactical Pursuit",
    sign: "LOCKDOWN",
    color: 0xfa6a76,
    roster: ["shield", "scout", "heavy", "patrol", "shield", "heavy"],
    active: 3,
    attackers: 1,
    gap: 300,
    spawn: 1100,
    exposure: 920,
    warn: 1050,
    recover: 1000,
  },
  {
    title: "Heavy Company",
    sign: "LAST CALL",
    color: 0xf6b96a,
    roster: ["heavy", "shield", "scout", "elite", "heavy", "scout"],
    active: 3,
    attackers: 1,
    gap: 250,
    spawn: 1050,
    exposure: 900,
    warn: 1000,
    recover: 1050,
  },
];
// Keep coordinates bounded by rebasing the street behind the camera.
export const streetZ = (index: number) => (WAVES.length - 1 - Math.min(index, 2)) * GAME_CONFIG.spacing;
/** Hard floors: whatever the wave, a warning and an exposed officer last at least this long, so attacks stay readable. */
export const FLOOR = { spawn: 690, warn: 750, exposure: 680, recover: 850, gap: 200 };
/** From these waves on, two officers may attack at once and four enemies may be out at once. */
export const ESCALATION = { secondAttacker: 8, fourthEnemy: 10 };
/**
 * Waves 7 and up repeat this five-wave cycle: build, build, peak, breather, captains. `pressure` tightens the timers;
 * every cycle adds `CYCLE_STEP` pressure and three more enemies, so each one is harder than the last.
 */
const CYCLE: { title: string; size: number; pressure: number; squad: EnemyKind[] }[] = [
  { title: "Hot Pursuit", size: 8, pressure: 6, squad: ["scout", "heavy", "shield", "patrol", "scout", "patrol", "heavy"] },
  { title: "No Quarter", size: 10, pressure: 9, squad: ["scout", "shield", "heavy", "scout", "patrol", "shield", "heavy", "patrol"] },
  { title: "Overtime", size: 12, pressure: 11, squad: ["heavy", "scout", "shield", "scout", "heavy", "patrol", "shield", "scout"] },
  { title: "Night Watch", size: 7, pressure: 5, squad: ["patrol", "scout", "patrol", "heavy", "patrol", "scout"] },
  { title: "Top Brass", size: 10, pressure: 10, squad: ["scout", "shield", "elite", "heavy", "patrol", "scout", "elite", "heavy"] },
];
const CYCLE_STEP = 9;
/** The two beats that open with a siren. */
export const PEAK = 2, CAPTAINS = 4;
/** Which beat of the cycle a wave is: 0-4, or -1 for the six opening streets. */
export const cycleBeat = (index: number) => (index < WAVES.length ? -1 : (index - WAVES.length) % CYCLE.length);
export function survivalWave(index: number): Wave {
  if (index < WAVES.length) return WAVES[index];
  const beat = CYCLE[cycleBeat(index)];
  const cycle = Math.floor((index - WAVES.length) / CYCLE.length);
  const pressure = beat.pressure + cycle * CYCLE_STEP;
  return {
    ...WAVES[WAVES.length - 1],
    title: beat.title,
    roster: Array.from({ length: Math.min(18, beat.size + cycle * 3) }, (_, i) => beat.squad[i % beat.squad.length]),
    active: index + 1 >= ESCALATION.fourthEnemy ? 4 : 3,
    attackers: index + 1 >= ESCALATION.secondAttacker ? 2 : 1,
    gap: Math.max(FLOOR.gap, 450 - pressure * 20),
    spawn: Math.max(FLOOR.spawn, 1000 - pressure * 30),
    warn: Math.max(FLOOR.warn, 980 - pressure * 20),
    exposure: Math.max(FLOOR.exposure, 1020 - pressure * 35),
    recover: Math.max(FLOOR.recover, 1150 - pressure * 40),
  };
}
/** Figures built of each kind. When a kind has none free, the next one on the roster who has goes first. */
export const FIGURES: Record<EnemyKind, number> = { lookout: 2, sneaky: 2, showoff: 2, patrol: 4, scout: 4, heavy: 4, shield: 4, elite: 3 };

/**
 * What sets the officers apart, besides HP and speed. The first three add to a post's score when they pick one:
 * `flank` for a forward post, `facing` for the rear post straight across from the Joker, `centre` for the middle one.
 * `stays`: how many more attacks they make from a post before moving on. `suppresses`: shoots sooner at a Joker behind
 * cover, to wear it down. `orders`: ms between sending others to a better post.
 */
export const ROLES: Record<EnemyKind, { flank: number; facing: number; centre: number; stays: number; suppresses?: boolean; orders?: number }> = {
  lookout: { flank: 0, facing: 0, centre: 0, stays: 0 },
  sneaky: { flank: 0, facing: 0, centre: 0, stays: 0 },
  showoff: { flank: 0, facing: 0, centre: 0, stays: 0 },
  patrol: { flank: 0.4, facing: 0, centre: 0, stays: 0 },
  scout: { flank: 4, facing: 0, centre: 0, stays: 0 },
  heavy: { flank: -3, facing: 2.5, centre: 0, stays: 1, suppresses: true },
  shield: { flank: 2.6, facing: 0, centre: 0, stays: 1 },
  elite: { flank: -2, facing: 0, centre: 2.5, stays: 0, orders: 5200 },
};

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
