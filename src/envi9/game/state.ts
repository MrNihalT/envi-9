import * as THREE from "three";
import { Arsenal } from "./arsenal";
import type { Cue } from "./audio";
import { CAST, FALLS, GAME_CONFIG as C, SNIPER, streetZ, survivalWave, type EnemyKind, type Weapon } from "./config";
import { createGait, type Gait } from "./gait";
import type { EnemyRig, buildWorld } from "./world";

export type Phase = "title" | "playing" | "paused" | "ending" | "over";
export type Hud = {
  score: number;
  lives: number;
  combo: number;
  multiplier: number;
  level: number;
  down: number;
  total: number;
  weapon: Weapon;
  loaded: number;
  reserve: number;
  reload: number;
  cover: string;
  durability: number;
  capacity: number;
  street: string;
  warning: string;
  banner: string;
  running: boolean;
  /** The Long Laugh is scoped: time runs slow until the trigger is released (or the focus meter runs dry). */
  scope: boolean;
  /** Slow-motion focus left, 0-1 in steps of 1/60. */
  focus: number;
};
export type Results = {
  score: number;
  bestCombo: number;
  hits: number;
  shots: number;
  accuracy: number;
  escaped: number;
  /** Leg wounds dealt: shots to the legs that left a goon limping instead of dropping them. */
  wounded: number;
  wave: number;
  best: number;
  newBest: boolean;
};
export type FeedbackEvent =
  | { type: "burst"; x: number; y: number; text: string; big: boolean }
  | { type: "popup"; x: number; y: number; text: string }
  | { type: "miss"; x: number; y: number }
  /** Shotgun blast ring: centre and radius in CSS pixels. */
  | { type: "blast"; x: number; y: number; r: number }
  | { type: "quip"; text: string }
  | { type: "lifeLost" };

export type GameCallbacks = {
  onPhase(phase: Phase): void;
  /** Every model has arrived (or failed) and every shader is compiled. */
  onReady?(): void;
  onHud(hud: Hud): void;
  onFeedback(event: FeedbackEvent): void;
  onResults(results: Results): void;
  /** Reticle position in CSS pixels, relative to the canvas; `spread` is the shotgun's radius there (0 for the pistol). */
  onReticle(x: number, y: number, onTarget: boolean, spread: number): void;
};

export type Enemy = {
  rig: EnemyRig;
  state: "hidden" | "enter" | "peek" | "withdraw" | "relocate" | "exposed" | "track" | "warn" | "salvo" | "recover" | "hit" | "flee";
  // ±1 and 0 are rear posts. ±2 are forward flank positions.
  lane: number;
  previous: number;
  path: [number, number][];
  hp: number;
  until: number;
  rounds: number;
  cycle: number;
  flash: number;
  born: number;
  /** Attacks made from this post so far. */
  stayed: number;
  /** A first shot to the legs doesn't drop them: they go down on one knee, then limp for the rest of their life. */
  wounds: { leg: boolean };
  /** The leg wound stuns them until this clock time; officers then fight back. */
  stunUntil: number;
  gait: Gait;
  /** How a hit pushes the upper body: `back` away from the Joker, `side` across. It springs back. */
  shove: { back: number; side: number };
  /** How they went down. */
  fall: { kind: keyof typeof FALLS; side: number };
};

export type Target = { enemy: Enemy; point: THREE.Vector3; real?: boolean };
export type World = ReturnType<typeof buildWorld>;

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const damp = THREE.MathUtils.damp;
/** For words and other things that don't matter to the outcome; gameplay uses `Game.random`. */
export const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
/** Posts ±1 and 0 are at the rear; ±2 are forward flank positions. */
export const isFlank = (post: number) => Math.abs(post) === 2;

/** Mulberry32: small, fast, and the same everywhere for the same seed. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Setup = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: World;
  callbacks: GameCallbacks;
  options: { reducedMotion: boolean };
  /** A finger is the main pointer: shots reach a little further. */
  coarse: boolean;
  play(cue: Cue, left?: number): void;
};

/**
 * Everything a round is made of, shared by the game's modules. Only the simulation step and the player's queued
 * commands change it, so the same seed and the same commands always play out the same way.
 *
 * Gameplay runs on `clock` and ambient animation on `vt`; both stop while paused, so nothing jumps on resume.
 */
export class Game {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly world: World;
  readonly callbacks: GameCallbacks;
  readonly options: { reducedMotion: boolean };
  readonly coarse: boolean;
  readonly play: Setup["play"];
  /** Canvas size in CSS pixels. */
  readonly size = { w: 1, h: 1 };
  readonly enemies: Enemy[];

  phase: Phase = "title";
  /** Simulation steps since the round began; commands are logged against it. */
  steps = 0;
  clock = 0;
  vt = 0;
  random = seeded(1);

  lives: number = C.startingLives;
  score = 0;
  combo = 0;
  bestCombo = 0;
  hits = 0;
  shots = 0;
  landed = 0;
  escaped = 0;
  wounded = 0;
  smashed = 0;
  blocked = 0;
  chains = 0;

  index = 0;
  encounter = survivalWave(0);
  down = 0;
  spawned = 0;
  nextSpawn = 0;
  /** Enemies of this wave still to come, in order. */
  toCome: EnemyKind[] = [];
  /** When each attack token is free again (one officer attacks for each), and when the last attack began. */
  tokens: number[] = [];
  lastAttack = 0;
  /** When a captain may next send someone to a better post. */
  nextOrder = 0;
  since = 0;
  endAt = 0;
  /** When the run to the next street began, or -1. */
  runAt = -1;
  runX = 0;

  lane = 0;
  x = 0;
  /** Speed along and down the street, in units a second, and the same a moment ago (the difference is his lean). */
  vx = 0;
  vz = 0;
  drift = 0;
  driftZ = 0;
  /** How far his hips have turned away from where his chest faces. */
  twist = 0;
  readonly gait = createGait();
  z = streetZ(0);
  duck = 0;
  hiding = false;
  sprint = false;
  peek = 0;
  /** Peek directions held down (keys or touch arrows), latest last, so letting go of one falls back to the other. */
  peekHeld: number[] = [];
  /** C is held: letting go stands the Joker up again. */
  coverHeld = false;
  exposeUntil = 0;
  immune = 0;
  ambient = 0;

  arsenal = new Arsenal();
  weapon: Weapon = "pistol";
  readonly aim = { x: 0.5, y: 0.45 };
  /** Where the reticle points, 8 units down the street. */
  readonly aimPoint = new THREE.Vector3();
  /** The Long Laugh is up: time runs slow, and `focus` (real ms) drains until it fires. */
  scoped = false;
  focus: number = SNIPER.hold;
  /** Enemies the current trigger pull has already hit. */
  struck = new Set<Enemy>();
  /** Trigger pulls, and those that hit an enemy or a police post. A volley is one pull. */
  pulls = 0;
  pullsLanded = 0;
  /** Lives and trigger pulls when this street began, for its bonuses, and the banner once it is clear. */
  readonly streetFrom = { lives: 0, pulls: 0, pullsLanded: 0 };
  clearLine = "";
  /** What last cost a life or ended the round: for tuning, not shown to the player. */
  fate = "";
  /** A press that came too early, kept for a moment. `letGo`: the trigger was released again while it waited. */
  early: { press: "fire" | "reload" | Weapon; until: number; letGo: boolean } | null = null;
  /** The current trigger pull has hit something that protects a combo (an enemy, a police post or scenery). */
  volleyLanded = false;
  /** It has hit an enemy or a police post, so it counts towards the street's accuracy. */
  pullLanded = false;
  /** The next hit of this Jester volley can arc to other enemies. */
  charged = false;
  /** How far the view is tipped up and jolted back, and how quickly it settles (ms). Only drawn: aim uses the steady camera. */
  readonly kick = { tilt: 0, back: 0, settle: 70 };
  readonly jokerAnim = {
    shootT: -1e9,
    cheerT: -1e9,
    sulkT: -1e9,
    /** When he last dropped into cover, and last began to stand up for a shot. */
    coverT: -1e9,
    readyT: -1e9,
    /** The gun that fired last. */
    gun: "pistol" as Weapon,
    /** How a bolt pushed him, springing back. */
    shove: { back: 0, side: 0 },
    final: false,
  };

  private readonly hips: Map<THREE.Object3D, THREE.Object3D[]>;
  private readonly sight = new THREE.Raycaster();
  private readonly walls: THREE.Intersection[] = [];
  private readonly tmp = new THREE.Vector3();

  constructor(setup: Setup) {
    this.scene = setup.scene;
    this.camera = setup.camera;
    this.world = setup.world;
    this.callbacks = setup.callbacks;
    this.options = setup.options;
    this.coarse = setup.coarse;
    this.play = setup.play;
    this.enemies = setup.world.enemies.map((rig) => ({
      rig,
      state: "hidden",
      lane: 0,
      previous: 0,
      path: [],
      hp: 0,
      until: 0,
      rounds: 0,
      cycle: 0,
      stayed: 0,
      flash: 0,
      born: 0,
      wounds: { leg: false },
      stunUntil: 0,
      gait: createGait(),
      shove: { back: 0, side: 0 },
      fall: { kind: "thrown", side: 1 },
    }));
    this.hips = new Map(
      [this.world.joker.root, ...this.world.enemies.map((rig) => rig.root)].map((root) => [
        root,
        [root.getObjectByName("leftHip")!, root.getObjectByName("rightHip")!],
      ]),
    );
    // Where each hip sits at rest. The Joker's own model moves his when it loads (world.ts).
    for (const hips of this.hips.values()) for (const { userData, position } of hips) Object.assign(userData, { y: position.y, z: position.z, lift: 0 });
  }

  /** Back to the first second of a new round; the engine then sets up the first street. */
  reset(seed: number) {
    this.random = seeded(seed);
    this.steps = this.clock = this.score = this.combo = this.bestCombo = this.hits = this.shots = this.landed = 0;
    this.escaped = this.wounded = this.smashed = this.blocked = this.chains = 0;
    this.immune = this.lastAttack = this.nextOrder = this.ambient = 0;
    this.lives = C.startingLives;
    this.pulls = this.pullsLanded = 0;
    this.early = null;
    this.fate = "";
    this.struck.clear();
    this.focus = SNIPER.hold;
    this.scoped = this.coverHeld = this.sprint = this.charged = this.volleyLanded = false;
    this.arsenal = new Arsenal();
    Object.assign(this.jokerAnim, { shootT: -1e9, cheerT: -1e9, sulkT: -1e9, coverT: -1e9, readyT: -1e9, gun: "pistol", final: false });
    Object.assign(this.jokerAnim.shove, { back: 0, side: 0 });
    Object.assign(this.gait, createGait());
    this.vx = this.vz = this.drift = this.driftZ = this.twist = 0;
    Object.assign(this.kick, { tilt: 0, back: 0 });
    this.aim.x = 0.5;
    this.aim.y = 0.45;
  }

  /* ---------------------------------------------------------------- questions the modules ask */
  get street() {
    return this.world.blocks[this.index % this.world.blocks.length];
  }
  /** The cover in front of the Joker's position. */
  get shelter() {
    return this.street.cover[this.lane + 1];
  }
  /** In play, and not running between streets. */
  get active() {
    return this.phase === "playing" && this.runAt < 0;
  }
  /** Down behind standing cover, out of reach of rear fire. */
  get covered() {
    return this.shelter.hp > 0 && this.duck > 0.78 && Math.abs(this.x - this.lane * C.lane) < 0.45;
  }
  postIntact(lane: number) {
    return this.street.posts.some((post) => post.lane === lane && post.hp > 0);
  }
  postAt(object?: THREE.Object3D) {
    return object && this.street.posts.find((post) => post.solids[0] === object);
  }
  /** Enemies out in the open, and all enemies a shot could reach. */
  targetable() {
    return this.enemies.filter((e) => e.state === "track" || e.state === "warn" || e.state === "salvo");
  }
  hittable() {
    return this.enemies.filter((e) => e.state !== "hidden" && e.state !== "hit");
  }
  shoots(e: Enemy) {
    return CAST[e.rig.kind].shots > 0;
  }
  /** The first wall or cover between two points. Sweeping the whole segment keeps thin cover solid. */
  obstacle(a: THREE.Vector3, b: THREE.Vector3): THREE.Intersection | undefined {
    this.sight.set(a, this.tmp.subVectors(b, a).normalize());
    this.sight.far = a.distanceTo(b);
    this.walls.length = 0;
    return this.sight.intersectObjects(this.street.colliders, false, this.walls)[0];
  }
  /** A world position in CSS pixels. */
  toScreen(point: THREE.Vector3) {
    this.tmp.copy(point).project(this.camera);
    return { x: (this.tmp.x * 0.5 + 0.5) * this.size.w, y: (-this.tmp.y * 0.5 + 0.5) * this.size.h };
  }

  /* ---------------------------------------------------------------- things more than one module does */
  legs(root: THREE.Object3D) {
    return this.hips.get(root)!;
  }
  jolt(tilt: number, back: number, settle: number) {
    Object.assign(this.kick, { tilt, back, settle });
  }
  quip(text: string) {
    this.callbacks.onFeedback({ type: "quip", text });
  }
  popup(point: THREE.Vector3, text: string) {
    this.callbacks.onFeedback({ type: "popup", ...this.toScreen(point), text });
  }
  burst(point: THREE.Vector3, text: string, big: boolean) {
    this.callbacks.onFeedback({ type: "burst", ...this.toScreen(point), text, big });
  }
}
