import type { Level } from "./level.ts";
import { flood, sightClear, type Passage } from "./nav.ts";
import { CELL, clamp, distance, heading, tileOf, wrapAngle, type Point } from "./space.ts";

/** What guards see and hear. Pure rules, shared by Batman, the orderlies and the cameras. */
export type Eye = Point & { yaw: number };
export type Sight = { range: number; half: number; rate: number };
export type Reason = "close" | "running" | "light" | "moving" | "standing" | "open" | "noise" | "harley";
export const REASONS: Record<Reason, string> = {
  close: "too close", running: "you ran", light: "flashlight seen", moving: "you moved", standing: "standing in view",
  open: "no cover", noise: "heard you run", harley: "spotted Harley",
};
export type Target = Point & {
  head: Point; speed: number; crouched: boolean; light: boolean;
  /** How well lit the spot is, from 0 to 1. */
  lit: number;
};
/** Arm's length: the one place where nothing slows him down. */
export const REACH = 1.3;
/** Low furniture this tall hides someone crouching behind it. */
const HIDES = .9;

/** Whether low cover stands between a watcher and someone crouching. */
export function covered(level: Level, eye: Point, p: Point) {
  const dx = p.x - eye.x, dz = p.z - eye.z, length = Math.hypot(dx, dz);
  if (length < REACH) return false;
  const steps = Math.ceil(length / (CELL * .5)), seen = new Set<object>();
  for (let i = 0; i <= steps; i++) {
    const tile = tileOf(eye.z + dz * i / steps) * level.width + tileOf(eye.x + dx * i / steps);
    for (const solid of level.near[tile] ?? []) {
      if (solid.h < HIDES || seen.has(solid)) continue;
      seen.add(solid);
      // The part of the line inside the block.
      let from = 0, to = 1;
      for (const [start, delta, low, high] of [[eye.x, dx, solid.x - solid.w / 2, solid.x + solid.w / 2], [eye.z, dz, solid.z - solid.d / 2, solid.z + solid.d / 2]]) {
        if (Math.abs(delta) < 1e-9) { if (start < low || start > high) to = -1; continue; }
        const a = (low - start) / delta, b = (high - start) / delta;
        from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b));
      }
      // Cover works for whoever is near it. From far behind, a guard sees over the top.
      if (from < to && (1 - to) * length < 3.6) return true;
    }
  }
  return false;
}

const NOTHING = { seen: false, rate: 0, reason: "open" as Reason };
/** How fast a watcher's suspicion rises, and what gives the target away most. */
export function look(level: Level, eye: Eye, sight: Sight, target: Target, way: Passage) {
  const range = distance(eye, target);
  const hidden = target.lit < .6 && !target.light;
  const reach = sight.range * (hidden ? .72 : 1);
  if (range > reach) return NOTHING;
  const angle = Math.abs(wrapAngle(heading(eye, target) - eye.yaw));
  if (angle > sight.half && range > REACH + .15) return NOTHING;
  let part = 1;
  if (!sightClear(level, eye, target, way) || target.crouched && covered(level, eye, target)) {
    // Only a leaning head shows.
    if (target.head === target || !sightClear(level, eye, target.head, way) || target.crouched && covered(level, eye, target.head)) return NOTHING;
    part = .35;
  }
  const near = clamp((range - 2) / Math.max(.1, reach - 2), 0, 1), centre = clamp(angle / sight.half, 0, 1);
  const factors: [Reason, number][] = [
    ["close", 1.6 - 1.05 * near],
    ["running", target.speed > 3.4 ? 1.45 : 1],
    ["light", target.light ? 1.4 : 1],
    ["moving", target.speed > .4 ? 1 : .68],
    ["standing", target.crouched ? .6 : 1.08],
  ];
  let rate = sight.rate * part * (1.15 - .5 * centre) * (hidden ? .5 : 1), reason: Reason = "open", most = 1.2;
  for (const [name, factor] of factors) {
    rate *= factor;
    if (factor > most) { most = factor; reason = name; }
  }
  if (reason === "open" && !target.crouched) reason = target.speed > .4 ? "moving" : "standing";
  // Never less than a second to full suspicion, except at arm's length.
  return { seen: true, rate: range < REACH ? 3 : clamp(rate, .1, 1), reason };
}

/** How far each way of moving carries, in metres of open floor. */
export const NOISE = { crouch: .7, walk: 3.4, sprint: 11.5, decoy: 32 } as const;
/**
 * A short dash is only as loud as its steps. After `free` seconds without a break it echoes through the building,
 * `grow` metres further every second, up to `most`. It dies down twice as fast.
 */
export const RACKET = { free: 1.8, grow: 6, most: 26 } as const;
export const echoOf = (seconds: number) => clamp((seconds - RACKET.free) * RACKET.grow, 0, RACKET.most);
/**
 * How far sound travels from one place to another. It goes straight through open air, and otherwise along the
 * rooms and round their corners, never straight through a wall. A closed door muffles it like a long corridor.
 */
export function soundRange(level: Level, from: Point, to: Point, way: Passage, most: number) {
  const straight = distance(from, to);
  if (straight > most) return Infinity;
  const air = { gate: true, vents: true, shut: way.shut };
  if (sightClear(level, from, to, air)) return straight;
  const limit = Math.ceil(most / CELL) + 1, tile = tileOf(from.z) * level.width + tileOf(from.x);
  const steps = flood(level, to, { gate: true, vents: true }, limit, true)[tile];
  if (steps < 0) return Infinity;
  // Every closed door between the two rooms swallows some of it.
  const muffled = way.shut?.size && !sightClear(level, from, to, { gate: true, vents: true }) ? doorsBetween(level, from, to, way.shut) : way.shut?.size ? 1 : 0;
  return Math.max(straight, steps * CELL - CELL * .5) + muffled * 6;
}
/** Closed doors that touch the shortest way between two places. */
function doorsBetween(level: Level, from: Point, to: Point, shut: ReadonlySet<number>) {
  const steps = flood(level, to, { gate: true, vents: true }, Infinity, true), { width } = level;
  let n = tileOf(from.z) * width + tileOf(from.x), doors = 0;
  for (let i = steps[n]; i > 0; i--) {
    if (shut.has(n)) doors++;
    n = [n + 1, n - 1, n + width, n - width].find(m => steps[m] === i - 1) ?? n;
  }
  return doors;
}
