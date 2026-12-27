import type { Level, Portal } from "./level.ts";
import { hangsAcross } from "./nav.ts";
import { CELL, tileOf, wrapAngle, type Point } from "./space.ts";

/** One chain of openings from a region to another, short enough that a straight line fits through all of them. */
type Chain = { to: number; portals: Portal[] };
export type Views = Chain[][];
const cross = (ax: number, az: number, bx: number, bz: number) => ax * bz - az * bx;

/** Whether some straight line passes through every opening. Such a line can always be moved to touch two end points. */
function threads(portals: Portal[]) {
  if (portals.length < 3) return true;
  const ends = portals.flatMap(p => [[p.ax, p.az], [p.bx, p.bz]]);
  for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) {
    const [px, pz] = ends[i], dx = ends[j][0] - px, dz = ends[j][1] - pz;
    if (Math.abs(dx) + Math.abs(dz) < 1e-6) continue;
    const slack = 1e-4 * Math.hypot(dx, dz);
    if (portals.every(p => {
      const a = cross(dx, dz, p.ax - px, p.az - pz), b = cross(dx, dz, p.bx - px, p.bz - pz);
      return a <= slack && b >= -slack || b <= slack && a >= -slack;
    })) return true;
  }
  return false;
}

const tables = new WeakMap<Level, Views>();
/** Worked out once per map: every region that could ever be seen from each region, and through which openings. */
export function viewsFor(level: Level): Views {
  let table = tables.get(level);
  if (table) return table;
  const exits = level.regions.map((_, i) => level.portals.filter(p => p.a === i || p.b === i));
  table = level.regions.map((_, from) => {
    const chains: Chain[] = [];
    const seen = new Set([from]);
    const walk = (region: number, trail: Portal[]) => {
      for (const portal of exits[region]) {
        const to = portal.a === region ? portal.b : portal.a;
        if (seen.has(to)) continue;
        const next = [...trail, portal];
        if (!threads(next)) continue;
        chains.push({ to, portals: next });
        seen.add(to); walk(to, next); seen.delete(to);
      }
    };
    walk(from, []);
    return chains;
  });
  tables.set(level, table);
  return table;
}
export const regionOf = (level: Level, p: Point) => level.regionAt[tileOf(p.z) * level.width + tileOf(p.x)] ?? -1;

/**
 * The regions to draw from one eye position, narrowed to the angle the camera covers. `shut` holds tiles that
 * currently block sight completely.
 */
export function visibleRegions(level: Level, eye: Point, yaw: number, half: number, shut?: ReadonlySet<number>) {
  const from = regionOf(level, eye);
  const result = new Set<number>();
  if (from < 0) return level.regions.reduce((all, _, i) => all.add(i), result);
  result.add(from);
  const open = half >= 1.5;
  for (const { to, portals } of viewsFor(level)[from]) {
    if (result.has(to)) continue;
    let low = -half, high = half, clear = true, last = -1;
    for (const p of portals) {
      if (shut?.has(p.tile)) {
        // A closed door shows its near side: only what lies past the middle of the doorway is hidden.
        const x = p.tile % level.width * CELL, z = Math.floor(p.tile / level.width) * CELL;
        const inside = level.regionAt[p.tile] === from;
        const beyond = hangsAcross(level, p.tile) ? (p.az - z) * (eye.z - z) < 0 : (p.ax - x) * (eye.x - x) < 0;
        if (last === p.tile || inside && beyond) { clear = false; break; }
      }
      last = p.tile;
      if (open) continue;
      // Standing in the opening itself: it hides nothing.
      const along = Math.max(0, Math.min(1, ((eye.x - p.ax) * (p.bx - p.ax) + (eye.z - p.az) * (p.bz - p.az)) / ((p.bx - p.ax) ** 2 + (p.bz - p.az) ** 2)));
      if (Math.hypot(p.ax + (p.bx - p.ax) * along - eye.x, p.az + (p.bz - p.az) * along - eye.z) < CELL * .12) continue;
      const a = wrapAngle(Math.atan2(eye.x - p.ax, eye.z - p.az) - yaw), b = wrapAngle(Math.atan2(eye.x - p.bx, eye.z - p.bz) - yaw);
      const least = Math.min(a, b), most = Math.max(a, b);
      if (most - least <= Math.PI) { low = Math.max(low, least); high = Math.min(high, most); }
      else if (most < high) low = Math.max(low, most);
      else high = Math.min(high, least);
      if (low >= high) { clear = false; break; }
    }
    if (clear) result.add(to);
  }
  return result;
}
