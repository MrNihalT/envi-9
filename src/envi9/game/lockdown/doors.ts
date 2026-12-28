import { hangsAcross, sightClear } from "./nav.ts";
import { CELL, distance, forward, nextRandom, type Point } from "./space.ts";
import { say, type Run, type Walker } from "./state.ts";

/** Hinged double doors in the doorways. Closed ones block sight, muffle sound and stand in the way. */
export type DoorState = { open: boolean; swing: number; quiet: boolean };
const SWING = { quiet: .85, loud: .42 } as const;
/** How far an ordinary door carries, and one eased shut by someone crouching. */
export const DOOR_NOISE = { loud: 5.5, quiet: .8 } as const;

export function hangDoors(run: Run) {
  run.doors = run.level.doors.map(door => {
    // About a third start closed, though never one in the Joker's own room.
    const open = nextRandom(run.random) > .34 || distance(door, run.player) < 3 * CELL;
    if (!open) run.shut.add(door.tile);
    return { open, swing: open ? 1 : 0, quiet: false };
  });
}
const bodies = (run: Run): Point[] => [run.player, run.bat, run.harley, ...run.staff];
/** Opens or closes a door. Returns how far it can be heard, or 0 when someone is standing in it. */
export function toggleDoor(run: Run, id: number, quiet: boolean) {
  const door = run.doors[id], spot = run.level.doors[id];
  if (door.open && bodies(run).some(p => distance(p, spot) < 1.25)) return 0;
  door.open = !door.open; door.quiet = quiet;
  return quiet ? DOOR_NOISE.quiet : DOOR_NOISE.loud;
}
export function stepDoors(run: Run, dt: number) {
  run.doors.forEach((door, i) => {
    const goal = Number(door.open), { tile } = run.level.doors[i];
    if (door.swing === goal) return;
    const step = dt / (door.quiet ? SWING.quiet : SWING.loud);
    // Nobody is ever shut into a door: it waits for them.
    if (!door.open && bodies(run).some(p => distance(p, run.level.doors[i]) < .75)) { door.open = true; return; }
    door.swing = goal ? Math.min(1, door.swing + step) : Math.max(0, door.swing - step);
    if (door.swing > .5) { if (!run.sealed.has(tile)) run.shut.delete(tile); } else run.shut.add(tile);
  });
}
/** The door the Joker is facing, if it is within reach. */
export function doorAt(run: Run) {
  const dir = forward(run.yaw);
  let best = -1, nearest = 2.3;
  run.level.doors.forEach((door, i) => {
    const d = distance(door, run.player);
    if (d >= nearest || run.sealed.has(door.tile)) return;
    const facing = dir.x * (door.x - run.player.x) + dir.z * (door.z - run.player.z);
    // An open door is only worth offering from outside it; a closed one from anywhere close by.
    if (facing < d * .55 || run.doors[i].open && d < 1.2) return;
    if (!sightClear(run.level, run.player, { x: door.x + (run.player.x - door.x) * .15, z: door.z + (run.player.z - door.z) * .15 }, { gate: true, shut: run.shut })) return;
    nearest = d; best = i;
  });
  return best;
}
/** A closed door right in front of someone who is moving, or -1. */
export function doorInWay(run: Run, body: Point, dx: number, dz: number, reach: number) {
  return run.level.doors.findIndex((door, i) => {
    if (run.doors[i].open || run.sealed.has(door.tile)) return false;
    const across = hangsAcross(run.level, door.tile);
    const side = across ? door.z - body.z : door.x - body.x, off = across ? door.x - body.x : door.z - body.z, going = across ? dz : dx;
    return Math.abs(side) < reach && Math.abs(off) < CELL * .5 && side * going > 0;
  });
}
/** Guards and Harley open doors as they come to them. True while they have to wait for one. */
export function openAhead(run: Run, actor: Walker, target: Point) {
  const id = doorInWay(run, actor, target.x - actor.x, target.z - actor.z, .85);
  if (id < 0) {
    // It may already be moving.
    return run.level.doors.some((door, i) => run.doors[i].open && run.doors[i].swing < .55 && distance(door, actor) < .9);
  }
  run.doors[id].open = true; run.doors[id].quiet = false;
  // A door someone else opens is news, so it is written on screen as well as heard.
  if (actor !== run.harley && run.cue.until < run.time && distance(run.level.doors[id], run.player) < 13) say(run, "Nearby", "A door opens.");
  return true;
}
