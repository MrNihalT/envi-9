import type { Level } from "./level.ts";
import { blockedAt, settle, sightClear, type Passage } from "./nav.ts";
import { CELL, clamp, distance, forward, tileOf, type Point } from "./space.ts";

/** How the Joker moves. Pure rules: the camera, the hands and the footsteps all read `paces` from here. */
export const SPEED = { walk: 2.85, sprint: 4.55, crouch: 1.5 } as const;
/** Seconds to reach full speed, and to stop from it. */
export const RAMP = .12;
/** The Joker's own width, for walls and furniture. */
export const PLAYER_RADIUS = .3;
export const EYE = { stand: 1.68, crouch: 1.0 } as const;
export const LEAN = .55;
/** Metres per step, so faster gaits take longer steps. */
const STEP_LENGTH = { walk: 1.18, sprint: 1.34, crouch: .78 } as const;

export type Input = { forward: number; strafe: number; sprint: boolean; crouch?: boolean; lean?: number; light?: boolean };
export type Mover = {
  level: Level; player: Point; yaw: number; velocity: Point;
  /** Real speed over the floor, in metres a second. */
  motion: number;
  sprint: boolean; crouched: boolean;
  /** 0 standing, 1 fully down. */
  stance: number;
  /** Sideways offset of the head, in metres; positive is right. */
  lean: number;
  /** Steps taken so far, with fractions. Everything that bobs, sways or sounds follows it. */
  paces: number;
};
export const inVent = (level: Level, p: Point) => level.plan[tileOf(p.z)]?.[tileOf(p.x)] === "v";
export const eyeHeight = ({ stance }: Pick<Mover, "stance">) => EYE.stand + (EYE.crouch - EYE.stand) * stance * stance * (3 - 2 * stance);
/** Where the head really is: beside the body when leaning. */
export function headOf({ player, yaw, lean }: Pick<Mover, "player" | "yaw" | "lean">): Point {
  return lean ? { x: player.x + Math.cos(yaw) * lean, z: player.z - Math.sin(yaw) * lean } : player;
}

const toward = (from: number, to: number, step: number) => from + clamp(to - from, -step, step);
export function movePlayer(run: Mover, input: Input, way: Passage, dt: number) {
  const { level, player, velocity } = run;
  const vent = inVent(level, player);
  run.crouched = vent || !!input.crouch;
  run.stance = toward(run.stance, Number(run.crouched), dt / .18);
  run.sprint = input.sprint && !run.crouched;
  const gait = run.crouched ? "crouch" : run.sprint ? "sprint" : "walk";
  const f = forward(run.yaw), norm = Math.max(1, Math.hypot(input.forward, input.strafe));
  const speed = SPEED[gait] / norm;
  const wantX = (f.x * input.forward - f.z * input.strafe) * speed, wantZ = (f.z * input.forward + f.x * input.strafe) * speed;
  const gapX = wantX - velocity.x, gapZ = wantZ - velocity.z, gap = Math.hypot(gapX, gapZ);
  const most = Math.max(SPEED[gait], Math.hypot(velocity.x, velocity.z) > SPEED.walk * 1.02 ? SPEED.sprint : 0) / RAMP * dt;
  const share = gap > most ? most / gap : 1;
  velocity.x += gapX * share; velocity.z += gapZ * share;
  const before = { x: player.x, z: player.z };
  player.x += velocity.x * dt; player.z += velocity.z * dt;
  settle(level, player, PLAYER_RADIUS, { ...way, vents: vent || run.stance > .6 });
  const moved = distance(before, player);
  run.motion = moved / dt;
  // Whatever a wall stopped is gone; sliding along it keeps the rest.
  velocity.x = (player.x - before.x) / dt; velocity.z = (player.z - before.z) / dt;
  if (moved > 1e-5) run.paces += moved / STEP_LENGTH[gait];
  leanTo(run, input.lean ?? 0, way, dt);
}
function leanTo(run: Mover, side: number, way: Passage, dt: number) {
  let reach = side * LEAN;
  const right = { x: Math.cos(run.yaw), z: -Math.sin(run.yaw) };
  // The head stops short of a wall.
  const open = (offset: number) => { const d = offset + Math.sign(offset) * .2; return !blockedAt(run.level, run.player.x + right.x * d, run.player.z + right.z * d, way); };
  while (Math.abs(reach) > .02 && !open(reach)) reach *= .7;
  if (Math.abs(reach) <= .02) reach = 0;
  run.lean = toward(run.lean, reach, dt * LEAN / .16);
}
/** Which way round a nearby corner a lean would help: -1 left, 1 right, 0 when there is no edge to lean around. */
export function peekSide(run: Pick<Mover, "level" | "player" | "yaw">, way: Passage) {
  const ahead = forward(run.yaw), { player: p, level } = run;
  const far = (from: Point, d: number) => ({ x: from.x + ahead.x * d, z: from.z + ahead.z * d });
  if (sightClear(level, p, far(p, 1.9), way)) return 0;
  for (const side of [1, -1]) {
    const head = { x: p.x + Math.cos(run.yaw) * side * (LEAN + .35), z: p.z - Math.sin(run.yaw) * side * (LEAN + .35) };
    if (sightClear(level, p, head, way) && sightClear(level, head, far(head, CELL * 1.1), way)) return side;
  }
  return 0;
}
