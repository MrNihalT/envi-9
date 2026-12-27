/** Small pure helpers shared by the rules, the level data and the drawing. */
export const CELL = 2.65;
export type Point = { x: number; z: number };
/** Tile coordinates, as written in the level data. */
export type Tile = readonly [x: number, z: number];
export const at = (x: number, z: number): Point => ({ x: x * CELL, z: z * CELL });
export const tileOf = (value: number) => Math.floor(value / CELL + .5);
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const heading = (from: Point, to: Point) => Math.atan2(from.x - to.x, from.z - to.z);
export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
export const forward = (yaw: number): Point => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

/** One seeded generator (mulberry32). Its whole state is a number, so a run can carry and replay it. */
export function nextRandom(state: { seed: number }) {
  state.seed = (state.seed + 0x6d2b79f5) >>> 0;
  let t = state.seed;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
