import { walk } from "./guards.ts";
import { fits, settle, tileBlocked } from "./nav.ts";
import { at, distance, heading, tileOf, wrapAngle, type Point } from "./space.ts";
import { footpath, passage, say, type Run } from "./state.ts";

/** Harley: she follows or waits, copies the Joker's crouch, and always makes way for him. */
const FOLLOW = { start: 1.75, stop: 1.3 } as const;
const SIZE = .28;
const PACE = { story: 4.15, blackout: 3.6 } as const;

export function command(run: Run) {
  if (run.phase !== "playing" || !run.rescued) return false;
  run.waiting = !run.waiting;
  say(run, "Harley", run.waiting ? "Fine. I’ll wait right here." : "Comin’, puddin’!");
  return true;
}
const inDoorway = (run: Run, p: Point) => !!run.level.regions[run.level.regionAt[tileOf(p.z) * run.level.width + tileOf(p.x)]]?.doorway;
/** The nearest room floor beside a doorway, on Harley's own side of the Joker. */
function outOfDoorway(run: Run) {
  const { harley, level, player } = run, x = tileOf(harley.x), z = tileOf(harley.z);
  let best: Point | null = null, least = Infinity;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (tileBlocked(level, x + dx, z + dz, footpath(run))) continue;
    const p = at(x + dx, z + dz);
    const cost = distance(p, harley) + (distance(p, player) < 1 ? 5 : 0);
    if (cost < least) { least = cost; best = p; }
  }
  return best;
}
export function stepHarley(run: Run, dt: number) {
  if (!run.rescued) return;
  const { harley, player } = run, range = distance(harley, player);
  harley.speed = 0;
  run.low = run.crouched;
  const speed = run.low ? 1.75 : PACE[run.contract];
  const walking = harley.path.length > 0;
  const far = range > (walking ? FOLLOW.stop : FOLLOW.start);
  let goal: Point | null = !run.waiting && far ? player : null;
  // Standing still in a doorway would block it, so she steps into the room first.
  if (!goal && inDoorway(run, harley)) goal = outOfDoorway(run);
  if (goal) { walk(run, harley, goal, speed, dt); harley.look *= 1 - Math.min(1, 4 * dt); }
  else {
    harley.path.length = 0; harley.goal = null;
    // She looks at the Joker, and at Batman when he is close.
    const danger = distance(harley, run.bat) < 9 && Math.sin(run.time * 1.1) > .1 ? run.bat : player;
    const turn = wrapAngle(heading(harley, danger) - harley.yaw);
    harley.look += (Math.max(-1, Math.min(1, turn)) - harley.look) * Math.min(1, 5 * dt);
    if (Math.abs(turn) > .8) harley.yaw += turn * Math.min(1, 2.5 * dt);
  }
  giveWay(run, player, .3 + SIZE + .04);
  giveWay(run, run.bat, .34 + SIZE + .08);
  for (const guard of run.staff) giveWay(run, guard, .34 + SIZE + .08);
}
/** Bodies never overlap. Harley is the one who moves, so she can never pin the Joker in a doorway. */
function giveWay(run: Run, other: Point, gap: number) {
  const { harley } = run, dx = harley.x - other.x, dz = harley.z - other.z, d = Math.hypot(dx, dz);
  if (d >= gap) return;
  const push = gap - d, nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, way = passage(run);
  // A little sideways too, towards whichever side has room, so she steps round instead of walking backwards.
  const side = fits(run.level, { x: harley.x - nz * .3, z: harley.z + nx * .3 }, SIZE, way) ? 1 : -1;
  harley.x += nx * push - nz * push * .6 * side; harley.z += nz * push + nx * push * .6 * side;
  settle(run.level, harley, SIZE, way);
}
