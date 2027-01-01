import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import type * as THREE from "three";

/**
 * Runs the endless walk: front, hall, back door, courtyard, far door, front again. Everything that moves on it happens
 * in one ticker callback, always in the same order, so a canvas is never moved, shown or hidden without its matching
 * picture. This module is in the page's first bundle: three.js is imported for its types only.
 */
export type LoopPhase = "front" | "hall" | "exit" | "courtyard" | "return";

/** Plain values, no React state. */
export const loop = {
  phase: "front" as LoopPhase,
  /** 0..1, the back door walk (scroll-driven, reversible) */
  exit: 0,
  /** 0..1, the first screen after the back door: lens, eye height and gaze become the courtyard's own */
  settle: 0,
  /** 0..1, walk through the courtyard */
  courtyard: 0,
  /** 0..1, the far door walk (time-driven, one way) */
  passage: 0,
  /** 0..1, how far the camera has come from the bottom of the page to the far door */
  stride: 0,
  /** Opening angles as 0..1 */
  backDoor: 0,
  farDoor: 0,
  /** 0..1, how close the visitor is to starting the far door walk */
  intent: 0,
  /** 0 outdoors at the front, 1 in the hall */
  indoors: 0,
  /** Seconds since the last tick, never more than 0.05: a stall or a hidden tab pauses the walk instead of skipping it */
  dt: 0,
};

/** Floor centre of the back door in the hall, and the same point in the courtyard. Both rooms hang on this pair. */
export const HALL_DOOR = { x: -5.85, y: .12, z: -101.7 };
export const YARD_DOOR = { x: 0, y: 0, z: 7.7 };
/** The courtyard camera walks from z 6 this many metres to the far door. */
export const YARD_WALK = 52;

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
export const smoothstep = (value: number, from = 0, to = 1) => { const t = clamp01((value - from) / (to - from)); return t * t * (3 - 2 * t); };
export const smootherstep = (value: number, from = 0, to = 1) => { const t = clamp01((value - from) / (to - from)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eases toward a goal at the same speed on every display. */
export const damp = (value: number, goal: number, lambda: number, dt: number) => lerp(value, goal, 1 - Math.exp(-lambda * dt));
/** Reads a value from [at, value] pairs, eased between neighbours. */
export function curve(points: readonly (readonly [number, number])[], at: number) {
  let i = 1;
  while (i < points.length - 1 && at > points[i][0]) i++;
  const [a, from] = points[i - 1], [b, to] = points[i];
  return lerp(from, to, smoothstep(at, a, b));
}

// --- The ticker -----------------------------------------------------------------------------------------------------

const ORDER = ["scroll", "state", "hallPose", "yardPose", "swap", "hallDraw", "yardDraw"] as const;
type Step = (typeof ORDER)[number];
type Job = (time: number, dt: number) => void;
const jobs = new Map<Step, Set<Job>>(ORDER.map(step => [step, new Set()]));
let running = false;

function run(time: number, deltaMs: number) {
  loop.dt = Math.min(deltaMs / 1000, .05);
  for (const step of ORDER) {
    if (step === "scroll") scroll(time);
    else if (step === "state") state(Math.min(deltaMs / 1000, .5));
    for (const job of jobs.get(step)!) job(time, loop.dt);
  }
  afterDraw();
}

/** Adds work to one step of every tick. Returns the function that removes it. */
export function onTick(step: Step, job: Job) {
  jobs.get(step)!.add(job);
  if (!running) { running = true; gsap.ticker.add(run); gsap.ticker.lagSmoothing(0); }
  return () => {
    jobs.get(step)!.delete(job);
    if (!page && !scroller && [...jobs.values()].every(set => !set.size)) { gsap.ticker.remove(run); running = false; }
  };
}

// --- Page and scrolling ---------------------------------------------------------------------------------------------

let scroller: Lenis | null = null;
export function connectScroller(lenis: Lenis) {
  scroller = lenis;
  const stop = onTick("scroll", () => undefined);
  return () => { scroller = null; stop(); };
}

type Page = { directory: HTMLElement; stage: HTMLElement; hall: HTMLElement; walk: HTMLElement };
let page: Page | null = null;
/** In page pixels. `top` is where the directory starts below the top of the screen. */
export const measured = { top: Infinity, directory: 1, stage: 1, hall: 1, walk: 1 };
let stale = true, seenScroll = NaN;

export function connectPage(directory: HTMLElement) {
  const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  const parts: Page = page = { directory, stage: find(".asylum-stage"), hall: find("#hall"), walk: find(".hall-exit-walk") };
  const again = () => { stale = true; };
  const observer = new ResizeObserver(again);
  Object.values(parts).forEach(part => observer.observe(part));
  window.addEventListener("resize", again);
  again();
  const stop = onTick("state", () => undefined);
  return () => {
    if (walk) finishWalk();
    page = null;
    observer.disconnect();
    window.removeEventListener("resize", again);
    stop();
  };
}

function scroll(time: number) {
  scroller?.raf(time * 1000);
  // While the far door walk holds the page, nothing may move it: not the scrollbar, a script, or a phone's leftover swipe.
  if (walk && Math.abs(window.scrollY - walk.hold) > 1) window.scrollTo(0, walk.hold);
  if (window.scrollY !== seenScroll) { stale = true; seenScroll = window.scrollY; ScrollTrigger.update(); }
}

const phaseWatchers = new Set<(phase: LoopPhase) => void>();
/** Called now and whenever the visitor reaches another part of the walk. */
export function onPhase(watcher: (phase: LoopPhase) => void) {
  phaseWatchers.add(watcher);
  watcher(loop.phase);
  return () => { phaseWatchers.delete(watcher); };
}
function setPhase(phase: LoopPhase) {
  if (phase === loop.phase) return;
  loop.phase = phase;
  phaseWatchers.forEach(watcher => watcher(phase));
}

function state(realDt: number) {
  if (!page) return;
  if (stale) {
    stale = false;
    const box = page.directory.getBoundingClientRect();
    Object.assign(measured, { top: box.top, directory: box.height, stage: page.stage.offsetHeight, hall: page.hall.offsetHeight, walk: page.walk.offsetHeight });
  }
  const { top, directory, stage, walk: length, hall } = measured;
  loop.exit = clamp01(1 - (top - stage) / Math.max(1, length));
  const arrived = clamp01(1 - top / Math.max(1, stage));
  loop.settle = smootherstep(arrived);
  // The walk begins where the back door walk ends. On phones the last screen can be taller than the stage.
  const goal = clamp01((stage - top) / Math.max(1, directory - (window.innerHeight - stage)));
  // Straight after the door the camera keeps the scroll's own speed, so there is no dip at the seam; deeper in it glides.
  // While the courtyard is out of sight it goes straight to its place: nobody may watch it slide home.
  loop.courtyard = loop.exit <= .1 || walk ? goal : damp(loop.courtyard, goal, lerp(40, 2.5, arrived), loop.dt);
  loop.intent = damp(loop.intent, walk ? 0 : intentGoal, 9, loop.dt);
  if (walk) advance(realDt);
  setPhase(walk ? "return" : loop.exit >= 1 ? "courtyard" : loop.exit > 0 ? "exit" : top - length - hall > stage * .5 ? "front" : "hall");
  paintVignettes();
}

// --- The two worlds -------------------------------------------------------------------------------------------------

export type HallWorld = {
  camera: THREE.PerspectiveCamera;
  /** Brings the front to its exact first frame, and resolves once that frame is on screen. */
  settleFront(): Promise<void>;
};
export type YardWorld = {
  /** Textures, shaders and one full frame are done. */
  ready(): boolean;
  /** It will not become ready: no WebGL, or the graphics context is gone. */
  failed(): boolean;
  /** Puts the canvas above the page, still see-through. */
  cover(): void;
  reveal(opacity: number): void;
  /** The page has jumped: the far door may show what is behind it. */
  openPortal(): void;
  /** Puts the canvas back in its place behind the page. */
  land(): void;
};
export const worlds: { hall: HallWorld | null; yard: YardWorld | null } = { hall: null, yard: null };
export function connectWorld<K extends keyof typeof worlds>(name: K, world: NonNullable<(typeof worlds)[K]>) {
  worlds[name] = world as (typeof worlds)[K];
  return () => { if (worlds[name] === world) worlds[name] = null; };
}

// --- Vignettes ------------------------------------------------------------------------------------------------------

/** "hall" is the scrim behind the hall's controls and leaves with them; "shared" lies equally over both stages. */
type Vignette = "hall" | "shared";
const vignettes: Record<Vignette, { elements: Set<HTMLElement>; painted: string }> = { hall: { elements: new Set(), painted: "" }, shared: { elements: new Set(), painted: "" } };
export function connectVignette(kind: Vignette, element: HTMLElement) {
  vignettes[kind].elements.add(element);
  vignettes[kind].painted = "";
  return () => { vignettes[kind].elements.delete(element); };
}
const SHARED_VIGNETTE = [[0, 0], [.34, .3], [.6, .5], [.8, .5], [.95, .42], [1, .35]] as const;
function paintVignettes() {
  const paint = (kind: Vignette, strength: number) => {
    const group = vignettes[kind], value = strength.toFixed(3);
    if (value === group.painted) return;
    group.painted = value;
    group.elements.forEach(element => { element.style.opacity = value; });
  };
  paint("hall", loop.indoors * (1 - smoothstep(loop.exit, .4, .95)));
  paint("shared", curve(SHARED_VIGNETTE, loop.exit));
}

// --- The far door walk ----------------------------------------------------------------------------------------------

const COVER = .36, OPEN = 1.9, LATE = 4, FADE = .2;
/** While the front gets ready the camera already strolls toward the door, slower and slower, this far at most. */
const STROLL = .14, STROLL_TIME = 1.5;

type Walk = {
  step: "cover" | "settle" | "open" | "land";
  /** Scroll position that is held. */
  hold: number;
  time: number;
  covered: boolean;
  ready: boolean;
  strolled: number;
  jump: () => void;
  done: () => void;
  unlock: () => void;
};
let walk: Walk | null = null;
let intentGoal = 0;
/** 0..1: how much of a deliberate push at the bottom of the page has been made. */
export const setIntent = (value: number) => { intentGoal = clamp01(value); };
export const isWalking = () => walk !== null;

const KEYS = new Set([" ", "Spacebar", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
function lockPage() {
  const block = (event: Event) => { if (event.cancelable) event.preventDefault(); event.stopImmediatePropagation(); };
  const blockKey = (event: KeyboardEvent) => { if (KEYS.has(event.key)) block(event); };
  const options = { passive: false, capture: true };
  window.addEventListener("wheel", block, options);
  window.addEventListener("touchmove", block, options);
  window.addEventListener("keydown", blockKey, options);
  const resume = scroller && !scroller.isStopped;
  if (resume) scroller!.stop();
  return () => {
    window.removeEventListener("wheel", block, options);
    window.removeEventListener("touchmove", block, options);
    window.removeEventListener("keydown", blockKey, options);
    // Starting again clears Lenis's own speed and target.
    if (resume) scroller?.start();
  };
}

/**
 * Walks out of the far door and back to the front. `jump` takes the page to the top; it runs while the courtyard covers
 * the whole screen. Resolves when the visitor can scroll again. Without a courtyard to cover it, the jump is immediate.
 */
export function startReturn(jump: () => void): Promise<void> {
  if (walk) return Promise.resolve();
  const { hall, yard } = worlds;
  if (!page || !yard?.ready()) {
    jump();
    void hall?.settleFront();
    return Promise.resolve();
  }
  return new Promise(done => {
    walk = { step: "cover", hold: window.scrollY, time: 0, covered: false, ready: false, strolled: 0, jump, done, unlock: lockPage() };
    loop.passage = loop.stride = loop.farDoor = 0;
    note("cover");
    yard.cover();
  });
}

function advance(realDt: number) {
  const now = walk!, yard = worlds.yard;
  try {
    // The courtyard went away under the visitor: skip to the end instead of leaving them behind a dead canvas.
    if (!yard?.ready() && now.step !== "land") {
      if (now.step === "cover") takeJump(now);
      now.step = "land"; now.time = 0;
      land();
      return;
    }
    if (now.step === "cover") {
      now.time += loop.dt;
      if (now.covered) takeJump(now);
      else yard!.reveal(smoothstep(now.time / COVER));
    } else if (now.step === "settle") {
      // The limit counts real time, so a slow machine is not kept waiting behind a shut door for half a minute.
      now.time += realDt;
      now.strolled += loop.dt;
      loop.stride = STROLL * (1 - Math.exp(-now.strolled / STROLL_TIME));
      if (!now.ready && now.time > LATE && import.meta.env.DEV) console.warn("Loop: the front was not ready after 4 s; opening the far door anyway.");
      if (now.ready || now.time > LATE) { now.step = "open"; now.strolled = loop.stride; note("open"); }
    } else if (now.step === "open") {
      loop.passage = Math.min(1, loop.passage + loop.dt / OPEN);
      loop.farDoor = smoothstep(loop.passage, .14, .72);
      // Carries on at strolling speed, hurries through the middle and arrives at rest.
      const t = loop.passage, rest = 1 - now.strolled, speed = Math.min(1, (STROLL - now.strolled) / STROLL_TIME * OPEN / rest);
      loop.stride = now.strolled + rest * (t * t * t * (t * (t * 6 - 15) + 10) + speed * t * (1 - t) ** 4);
      if (loop.passage === 1) { now.step = "land"; now.time = 0; land(); }
    } else if ((now.time += loop.dt) >= .02) finishWalk();
  } catch (error) {
    finishWalk();
    throw error;
  }
}

function takeJump(now: Walk) {
  now.hold = 0;
  now.jump();
  window.scrollTo(0, 0);
  seenScroll = 0; stale = true;
  loop.exit = loop.settle = loop.courtyard = 0;
  ScrollTrigger.update();
  // The header and the hero text belong to the front; they come back once the visitor is standing in it.
  document.documentElement.dataset.loopWalk = "on";
  note("jump");
  worlds.yard?.openPortal();
  now.step = "settle"; now.time = 0;
  const settled = () => { now.ready = true; note("front-ready"); };
  if (worlds.hall) void worlds.hall.settleFront().then(settled, settled); else settled();
}

function land() {
  worlds.yard?.land();
  document.documentElement.dataset.loopWalk = "landing";
  window.setTimeout(() => { if (!walk) delete document.documentElement.dataset.loopWalk; }, FADE * 1000 + 50);
  note("land");
}

function finishWalk() {
  const now = walk;
  if (!now) return;
  walk = null;
  intentGoal = loop.intent = 0;
  loop.passage = loop.stride = loop.farDoor = 0;
  stale = true;
  try {
    if (now.step !== "land") { worlds.yard?.land(); delete document.documentElement.dataset.loopWalk; }
  } finally {
    now.unlock();
    note("release");
    now.done();
  }
}

/** The page may only jump once the covering picture has really been drawn at full strength. */
function afterDraw() {
  if (walk?.step === "cover" && walk.time >= COVER) walk.covered = true;
}

// --- Dev only -------------------------------------------------------------------------------------------------------

/** What the tests and the console can reach in each 3D world. */
export type LoopProbe = { camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; scene?: THREE.Scene; frame: () => void; lens?: unknown };
const probes: { loop: typeof loop; hall?: LoopProbe; yard?: LoopProbe; log: { name: string; at: number }[] } = { loop, log: [] };
if (import.meta.env.DEV && typeof window !== "undefined") Object.assign(window, { __loop: probes });

export function exposeLoop(world: "hall" | "yard", probe: LoopProbe | undefined) {
  if (import.meta.env.DEV) probes[world] = probe;
}
function note(name: string) {
  if (import.meta.env.DEV) probes.log.push({ name, at: Math.round(performance.now()) });
}
