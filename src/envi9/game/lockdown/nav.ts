import type { Level } from "./level.ts";
import { at, CELL, distance, tileOf, type Point } from "./space.ts";

/**
 * What is open right now. `shut` holds closed doors and shutters by doorway tile. They are thin: each one stands in
 * the middle of its doorway, so both halves of the doorway stay usable.
 */
export type Passage = { gate: boolean; shut?: ReadonlySet<number>; vents?: boolean };
export type Way = boolean | Passage;
const gateOf = (way: Way) => typeof way === "boolean" ? way : way.gate;

export function tileBlocked(level: Level, x: number, z: number, way: Way) {
  const symbol = level.plan[z]?.[x];
  if (!symbol || symbol === "#" || symbol === "G" && !gateOf(way)) return true;
  if (typeof way === "boolean") return symbol === "v";
  return symbol === "v" && !way.vents;
}
export const blockedAt = (level: Level, x: number, z: number, way: Way) => tileBlocked(level, tileOf(x), tileOf(z), way);

/** True when a doorway leads north and south, so its door hangs across it from west to east. */
export const hangsAcross = (level: Level, tile: number) => level.walls[tile - 1] === 1 && level.walls[tile + 1] === 1;
const THICK = .08;
/** Whether a straight line runs into something closed. */
function crossesShut(level: Level, a: Point, b: Point, shut: ReadonlySet<number>) {
  for (const tile of shut) {
    const cx = tile % level.width * CELL, cz = Math.floor(tile / level.width) * CELL;
    if (hangsAcross(level, tile)) {
      if ((a.z - cz) * (b.z - cz) >= 0) continue;
      const x = a.x + (b.x - a.x) * (cz - a.z) / (b.z - a.z);
      if (Math.abs(x - cx) <= CELL / 2) return true;
    } else {
      if ((a.x - cx) * (b.x - cx) >= 0) continue;
      const z = a.z + (b.z - a.z) * (cx - a.x) / (b.x - a.x);
      if (Math.abs(z - cz) <= CELL / 2) return true;
    }
  }
  return false;
}
/** Walls, gate and closed doors only. Furniture is low enough to see and reach over. */
export function sightClear(level: Level, a: Point, b: Point, way: Way) {
  // Steps from tile edge to tile edge, so nothing is skipped however long the line is.
  let x = tileOf(a.x), z = tileOf(a.z);
  const ex = tileOf(b.x), ez = tileOf(b.z);
  const dx = b.x - a.x, dz = b.z - a.z;
  const sx = Math.sign(dx), sz = Math.sign(dz);
  let tx = dx ? ((x + sx * .5) * CELL - a.x) / dx : Infinity, tz = dz ? ((z + sz * .5) * CELL - a.z) / dz : Infinity;
  const gx = dx ? CELL / Math.abs(dx) : Infinity, gz = dz ? CELL / Math.abs(dz) : Infinity;
  for (let i = 0; i < 128 && (x !== ex || z !== ez); i++) {
    if (Math.min(tx, tz) > 1) break;
    if (tx < tz) { x += sx; tx += gx; } else { z += sz; tz += gz; }
    if (tileBlocked(level, x, z, way)) return false;
  }
  return !tileBlocked(level, ex, ez, way) && !(typeof way !== "boolean" && way.shut?.size && crossesShut(level, a, b, way.shut));
}

/** Pushes a round body out of walls and furniture. Corners are rounded by the body, so it slides past them. */
export function settle(level: Level, p: Point, radius: number, way: Way) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    const push = (cx: number, cz: number, hw: number, hd: number) => {
      const nx = Math.max(cx - hw, Math.min(cx + hw, p.x)), nz = Math.max(cz - hd, Math.min(cz + hd, p.z));
      const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
      if (d >= radius) return;
      moved = true;
      if (d > 1e-6) { p.x = nx + dx / d * radius; p.z = nz + dz / d * radius; return; }
      // The centre is inside: leave through the nearest face.
      const left = p.x - (cx - hw), right = cx + hw - p.x, up = p.z - (cz - hd), down = cz + hd - p.z;
      const least = Math.min(left, right, up, down);
      if (least === left) p.x = cx - hw - radius;
      else if (least === right) p.x = cx + hw + radius;
      else if (least === up) p.z = cz - hd - radius;
      else p.z = cz + hd + radius;
    };
    const tx = tileOf(p.x), tz = tileOf(p.z);
    for (let z = tz - 1; z <= tz + 1; z++) for (let x = tx - 1; x <= tx + 1; x++) {
      if (tileBlocked(level, x, z, way)) push(x * CELL, z * CELL, CELL / 2, CELL / 2);
      if (typeof way !== "boolean" && way.shut?.has(z * level.width + x)) {
        const across = hangsAcross(level, z * level.width + x);
        push(x * CELL, z * CELL, across ? CELL / 2 : THICK, across ? THICK : CELL / 2);
      }
      for (const solid of level.near[z * level.width + x] ?? []) push(solid.x, solid.z, solid.w / 2, solid.d / 2);
    }
    if (!moved) return;
  }
}
export function fits(level: Level, p: Point, radius: number, way: Way) {
  const q = { x: p.x, z: p.z };
  settle(level, q, radius, way);
  return distance(p, q) < 1e-4;
}
/** True when a body of this width can walk the straight line without touching anything. */
export function walkClear(level: Level, a: Point, b: Point, radius: number, way: Way) {
  if (!sightClear(level, a, b, way)) return false;
  const steps = Math.ceil(distance(a, b) / .3);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!fits(level, { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, radius, way)) return false;
  }
  return true;
}

/**
 * What furniture does to the floor. `full` marks tiles whose middle is taken by cover or a stand, and `east` and
 * `south` mark steps to the next tile that a whole body can make. Walkers go round everything else.
 */
type Floor = { full: Uint8Array; east: Uint8Array; south: Uint8Array };
const floors = new WeakMap<Level, Floor>();
function floorOf(level: Level) {
  let floor = floors.get(level);
  if (!floor) {
    const table = new Uint8Array(level.walls.length), { width, height } = level;
    for (const solid of level.solids) {
      const x = tileOf(solid.x), z = tileOf(solid.z);
      const gapX = Math.abs(solid.x - x * CELL) - solid.w / 2, gapZ = Math.abs(solid.z - z * CELL) - solid.d / 2;
      if (Math.max(gapX, gapZ) < BODY) table[z * level.width + x] = 1;
    }
    floor = { full: table, east: new Uint8Array(table.length), south: new Uint8Array(table.length) };
    const open = { gate: true, vents: true };
    for (let z = 0; z < height - 1; z++) for (let x = 0; x < width - 1; x++) {
      const id = z * width + x;
      if (level.walls[id]) continue;
      if (!level.walls[id + 1] && walkClear(level, at(x, z), at(x + 1, z), BODY, open)) floor.east[id] = 1;
      if (!level.walls[id + width] && walkClear(level, at(x, z), at(x, z + 1), BODY, open)) floor.south[id] = 1;
    }
    floors.set(level, floor);
  }
  return floor;
}
export const BODY = .34;

/** Distance in tiles from every tile to one target tile, or -1 where it cannot be reached. */
export function flood(level: Level, to: Point, way: Way, limit = Infinity, sound = false) {
  const { width, height } = level;
  const steps = new Int16Array(width * height).fill(-1);
  const { full, east, south } = floorOf(level);
  const end = tileOf(to.z) * width + tileOf(to.x);
  steps[end] = 0;
  const shut = typeof way === "boolean" ? undefined : way.shut;
  /** Standing in a closed doorway, only the near side can be reached. */
  const nearSide = (dx: number, dz: number) => {
    const across = hangsAcross(level, end);
    const side = across ? Math.sign(to.z - Math.floor(end / width) * CELL) : Math.sign(to.x - end % width * CELL);
    return !side || (across ? dz : dx) === side;
  };
  const queue = [end];
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i], x = n % width, z = (n - x) / width;
    if (steps[n] >= limit) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = n + dx + dz * width;
      if (shut?.size && (shut.has(next) && !sound || n === end && shut.has(n) && !nearSide(dx, dz))) continue;
      if (x + dx < 0 || x + dx >= width || steps[next] !== -1 || tileBlocked(level, x + dx, z + dz, way) || !sound && full[next]) continue;
      // Stands themselves are only ever the start or the end of a walk.
      if (!sound && !full[n] && !(dx ? east[Math.min(n, next)] : south[Math.min(n, next)])) continue;
      steps[next] = steps[n] + 1;
      queue.push(next);
    }
  }
  return steps;
}

/** A walkable path that keeps the body off walls and furniture. Empty when there is none. */
export function findRoute(level: Level, from: Point, to: Point, way: Way, radius = BODY): Point[] {
  const goal = { x: to.x, z: to.z };
  if (blockedAt(level, to.x, to.z, way)) return [];
  settle(level, goal, radius, way);
  if (walkClear(level, from, goal, radius, way)) return [goal];
  const { width } = level;
  const steps = flood(level, goal, way);
  let x = tileOf(from.x), z = tileOf(from.z);
  let n = z * width + x;
  const { full } = floorOf(level);
  if (!(steps[n] >= 0)) {
    // Standing against cover, or being pushed off a line: start from the nearest neighbour that works.
    let best = Infinity, found = -1;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const m = n + dx + dz * width;
      if (!(steps[m] >= 0) || full[m]) continue;
      const d = distance(from, at(x + dx, z + dz));
      if (d < best && sightClear(level, from, at(x + dx, z + dz), way)) { best = d; found = m; }
    }
    if (found < 0) return [];
    n = found;
  }
  const points: Point[] = [];
  for (;;) {
    x = n % width; z = (n - x) / width;
    points.push(at(x, z));
    if (steps[n] === 0) break;
    n = [n + 1, n - 1, n + width, n - width].find(m => steps[m] === steps[n] - 1)!;
  }
  points[points.length - 1] = full[n] ? goal : points[points.length - 1];
  if (distance(points[points.length - 1], goal) > .05) points.push(goal);
  // Pull the path straight wherever the whole body fits.
  const path: Point[] = [];
  let here: Point = from;
  for (let i = 0; i < points.length;) {
    let far = i;
    for (let j = Math.min(points.length - 1, i + 9); j > i; j--) {
      if (walkClear(level, here, points[j], radius, way)) { far = j; break; }
    }
    path.push(points[far]);
    here = points[far];
    i = far + 1;
  }
  return path;
}

/** Tile-by-tile walking distance in metres, the measure behind every time limit. */
export function walkLength(level: Level, from: Point, to: Point, way: Way) {
  const table = flood(level, to, way), tile = tileOf(from.z) * level.width + tileOf(from.x);
  // A stand fills its own tile, so a walk that begins at one is measured from the tile beside it.
  const beside = [tile - 1, tile + 1, tile - level.width, tile + level.width].map(n => table[n]).filter(n => n >= 0);
  const steps = table[tile] >= 0 ? table[tile] : beside.length ? Math.min(...beside) + 1 : -1;
  return steps < 0 ? Infinity : steps * CELL;
}
