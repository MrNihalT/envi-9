import { levelFor } from "./nights.ts";
import type { Contract, Level, Task, TaskKind } from "./level.ts";
import { blockedAt, findRoute, settle, sightClear, type Way } from "./nav.ts";
import { CELL, clamp, distance, forward, heading, nextRandom, wrapAngle, type Point } from "./space.ts";

export { CELL, clamp, distance, heading, wrapAngle, type Point } from "./space.ts";
export { levelFor, NIGHTS } from "./nights.ts";
export type { Contract, Level, Task } from "./level.ts";

type Phase = "playing" | "paused" | "won" | "caught" | "timeout";
export type Gadget = "pop" | "fog";
export const KIT = {
  pop: { name: "Flag gun", action: "Decoy", cooldown: 1.15 },
  fog: { name: "Pocket fog", action: "Fog", cooldown: 1.6 },
} as const;
export const CONTRACTS = {
  story: { limit: 195, charges: 3, fog: 2 },
  blackout: { limit: 165, charges: 2, fog: 1 },
};
export type Input = { forward: number; strafe: number; sprint: boolean };

/** Night 1 on its own: the original ward, with the helpers that take no level. */
const OLD_WARD = levelFor(1);
export const PLAN = OLD_WARD.plan;
export const TASKS = OLD_WARD.stops;
export const falseCall = OLD_WARD.call;
export const blocked = (x: number, z: number, way: Way, level = OLD_WARD) => blockedAt(level, x, z, way);
export const lineClear = (a: Point, b: Point, way: Way, level = OLD_WARD) => sightClear(level, a, b, way);
export const route = (from: Point, to: Point, way: Way, level = OLD_WARD) => findRoute(level, from, to, way);
/** The Joker's own width, for walls and furniture. */
export const PLAYER_RADIUS = .3;
type Walker = Point & { yaw: number; path: Point[]; goal: Point | null; replansAt: number };
export type Run = {
  level: Level; phase: Phase; contract: Contract; time: number; limit: number; player: Point; yaw: number; pitch: number;
  motion: number; sprint: boolean; power: boolean; key: boolean; rescued: boolean;
  alert: number; peak: number; visible: boolean; cards: number; used: Set<number>;
  bat: Walker; harley: Walker;
  /** The one source of chance in a run. The same seed and input always play out the same way. */
  random: { seed: number };
  patrol: number; patrolIndex: number; investigate: Point | null; investigateUntil: number;
  batTravel: number;
  tricked: boolean; untilLured: number; lureDuration: number; lure: Point | null; assisted: boolean; escort: number;
  kit: Gadget; lastGadget: Gadget; equippedAt: number; charges: number; fogCharges: number;
  puff: Point | null; puffUntil: number; smoke: Point | null; smokeUntil: number;
  gadgetTime: number; message: string; messageUntil: number;
};
export function makeRun(contract: Contract = "story", night: number | Level = 1, seed = 7): Run {
  const level = typeof night === "number" ? levelFor(night) : night, random = { seed };
  const patrol = Math.floor(nextRandom(random) * level.patrols.length);
  const [first] = level.patrols[patrol];
  const settings = CONTRACTS[contract];
  return {
    level, phase: "playing", contract, limit: settings.limit, time: 0, player: { ...level.start },
    yaw: 0, pitch: 0, motion: 0, sprint: false, power: false, key: false, rescued: false,
    alert: 0, peak: 0, visible: false, cards: 0, used: new Set(),
    bat: { x: first[0] * CELL, z: first[1] * CELL, yaw: 0, path: [], goal: null, replansAt: 0 },
    harley: { ...level.cell, yaw: Math.PI, path: [], goal: null, replansAt: 0 },
    random, patrol, patrolIndex: 1, investigate: null, investigateUntil: 0, batTravel: 0,
    tricked: false, untilLured: 0, lureDuration: 1, lure: null, assisted: false, escort: 0,
    kit: "pop", lastGadget: "pop", equippedAt: -5, charges: settings.charges, fogCharges: settings.fog,
    puff: null, puffUntil: 0, smoke: null, smokeUntil: 0, gadgetTime: -5,
    message: "", messageUntil: 0,
  };
}
/** A retry gets a new seed, drawn from the last one, so Batman does not repeat himself. */
export function restartRun(previous: Run, fresh: boolean) {
  const run = makeRun(previous.contract, previous.level, Math.floor(nextRandom(previous.random) * 2 ** 31));
  if (fresh || previous.contract !== "story" || !previous.key || previous.phase === "won") return run;
  const key = previous.level.stops.find(task => task.kind === "K")!;
  run.player = { x: key.x - 1.2, z: key.z };
  run.yaw = Math.PI / 2;
  run.bat = { ...run.level.call, yaw: Math.PI, path: [], goal: null, replansAt: 0 };
  run.key = true;
  run.assisted = true;
  run.used.add(key.id);
  tell(run, `Checkpoint · Key kept. Unlock Cell 09 in ${roomOf(run, "G")}.`);
  return run;
}
export const gateOpen = ({ rescued }: Pick<Run, "rescued">) => rescued;
const stopOf = (run: Pick<Run, "level">, kind: TaskKind) => run.level.stops.find(stop => stop.kind === kind);
const roomOf = (run: Pick<Run, "level">, kind: TaskKind) => stopOf(run, kind)?.room ?? "";
const OBJECTIVES: Record<string, string> = {
  K: "Find the Cell 09 key", F: "Restore the power relay", S: "Switch off the cameras", G: "Unlock Cell 09 and free Harley", X: "Get Harley to the exit",
};
/** Tonight's main tasks in order. Blackout always needs the relay before the cell opens. */
export function tasksOf({ level, contract }: Pick<Run, "level" | "contract">) {
  const list: TaskKind[] = [...level.tasks];
  if (contract === "blackout" && !list.includes("F")) list.splice(list.indexOf("G"), 0, "F");
  return list;
}
export function nextObjective(run: Pick<Run, "level" | "contract" | "power" | "key" | "rescued">) {
  const done: Partial<Record<TaskKind, boolean>> = { K: run.key, F: run.power, G: run.rescued };
  const kind = tasksOf(run).find(task => !done[task]) ?? "X";
  return { kind, room: roomOf(run, kind), task: OBJECTIVES[kind] };
}
function movePlayer(run: Run, input: Input, dt: number) {
  const f = forward(run.yaw);
  const norm = Math.max(1, Math.hypot(input.forward, input.strafe));
  const speed = (run.sprint ? 4.55 : 2.85) * dt / norm;
  const dx = (f.x * input.forward - f.z * input.strafe) * speed;
  const dz = (f.z * input.forward + f.x * input.strafe) * speed;
  const p = run.player;
  const before = { ...p };
  p.x += dx; p.z += dz;
  settle(run.level, p, PLAYER_RADIUS, gateOpen(run));
  run.motion = distance(before, p) / dt;
}
export function patrolSense(run: Run) {
  const range = distance(run.player, run.bat);
  const open = range < 14 && lineClear(run.player, run.bat, gateOpen(run), run.level);
  const bearing = wrapAngle(run.yaw - heading(run.player, run.bat));
  const close = range < (open ? 5.5 : 3.1);
  const near = range < (open ? 10.5 : 6.4);
  const direction = !open ? null : Math.abs(bearing) < Math.PI / 4 ? "ahead" :
    Math.abs(bearing) > 3 * Math.PI / 4 ? "behind" : bearing > 0 ? "right" : "left";
  return { range, open, bearing, direction, strength: close ? 2 : near ? 1 : 0 };
}
function walk(run: Run, actor: Walker, goal: Point, speed: number, dt: number) {
  if (run.time >= actor.replansAt && (!actor.goal || distance(actor.goal, goal) > .8 || !actor.path.length)) {
    actor.goal = { ...goal };
    actor.path = route(actor, goal, gateOpen(run), run.level);
    actor.replansAt = run.time + .35;
  }
  while (actor.path.length && distance(actor, actor.path[0]) < .095) actor.path.shift();
  if (!actor.path.length) return 0;
  const target = actor.path[0];
  const d = distance(actor, target);
  actor.yaw += wrapAngle(heading(actor, target) - actor.yaw) * (1 - Math.exp(-10 * dt));
  const step = Math.min(d, speed * dt);
  actor.x += (target.x - actor.x) * step / d;
  actor.z += (target.z - actor.z) * step / d;
  return step;
}
function tell(run: Run, message: string) {
  run.message = message;
  run.messageUntil = run.time + 3.4;
}
export function targetAt(run: Run) {
  const dir = forward(run.yaw);
  let best: Task | undefined;
  let nearest = 2.25;
  for (const task of run.level.stops) {
    if (task.kind === "F" && run.contract === "story") continue;
    if (run.used.has(task.id)) continue;
    const d = distance(run.player, task);
    const facing = dir.x * (task.x - run.player.x) + dir.z * (task.z - run.player.z);
    const relaxedAim = run.contract === "story" && task.kind !== "c";
    if (d > nearest || (d > (relaxedAim ? 1.8 : 1.1) && facing < d * (relaxedAim ? .13 : .40)) ||
      !lineClear(run.player, task, gateOpen(run), run.level)) continue;
    nearest = d; best = task;
  }
  return best;
}
export function interact(run: Run) {
  if (run.phase !== "playing") return;
  const task = targetAt(run);
  if (!task) return;
  if (task.kind === "F" && !run.key) return tell(run, `The relay is locked. Find the Cell 09 key in ${roomOf(run, "K")}.`);
  if (task.kind === "L") {
    if (!run.key) return tell(run, `Find the Cell 09 key in ${roomOf(run, "K")} before making the call.`);
    if (run.untilLured > run.time && run.lure === run.level.call) return tell(run, "Batman is already checking the false call.");
    run.tricked = true;
    lureGuard(run, run.level.call, run.contract === "story" ? 18 : 13);
    return tell(run, "Batman’s heading west. Use the key at the Cell 09 gate.");
  }
  if (task.kind === "G") {
    if (!run.key) return tell(run, `Cell 09 is locked. The key is in ${roomOf(run, "K")}.`);
    if (run.contract === "blackout" && !run.power) return tell(run, `You have the key. Restore gate power in ${roomOf(run, "F")}.`);
  }
  if (task.kind === "X") {
    if (!run.rescued) return tell(run, "Harley is still in the holding cell.");
    const arrivalRadius = run.contract === "story" ? 6 : 4;
    if (distance(run.player, run.harley) > arrivalRadius || !lineClear(run.harley, task, gateOpen(run), run.level)) {
      return tell(run, "Stay by the exit. Harley is on her way.");
    }
    run.phase = "won";
    return;
  }
  run.used.add(task.id);
  if (task.kind === "F") { run.power = true; tell(run, `Power restored. Use the key at Cell 09 in ${roomOf(run, "G")}.`); }
  if (task.kind === "K") {
    run.key = true;
    tell(run, `Key secured. Next: ${roomOf(run, nextObjective(run).kind)}.`);
  }
  if (task.kind === "G") {
    run.rescued = true;
    tell(run, "Harley: About time, puddin’. Lead me to the garage!");
  }
  if (task.kind === "c") { run.cards++; tell(run, "+200 · Calling card"); }
}
export const chargesLeft = (run: Run) => run.kit === "pop" ? run.charges : run.fogCharges;
export function equipNext(run: Run) {
  if (run.phase !== "playing") return;
  run.kit = run.kit === "pop" ? "fog" : "pop";
  run.equippedAt = run.time;
}
export function gadgetReady(run: Run) {
  return chargesLeft(run) > 0 && run.time - run.gadgetTime >= KIT[run.kit].cooldown && run.time - run.equippedAt >= .25;
}
function lureGuard(run: Run, at: Point, seconds: number) {
  run.lure = at;
  run.untilLured = run.time + seconds;
  run.lureDuration = seconds;
  run.bat.replansAt = run.time;
  run.investigate = null;
  run.alert = 0;
  run.visible = false;
}
export function gadget(run: Run) {
  if (run.phase !== "playing" || !gadgetReady(run)) return false;
  run.gadgetTime = run.time;
  run.lastGadget = run.kit;
  if (run.kit === "fog") {
    run.fogCharges--;
    run.smoke = { ...run.player };
    run.smokeUntil = run.time + (run.contract === "story" ? 7 : 5.8);
    run.alert *= .25;
    tell(run, "Fog breaks sight. Use it to slip around the next corner.");
    return true;
  }
  const dir = forward(run.yaw);
  const at = { ...run.player };
  for (let d = .35; d < 6; d += .35) {
    const x = run.player.x + dir.x * d, z = run.player.z + dir.z * d;
    if (blocked(x, z, gateOpen(run), run.level)) break;
    at.x = x; at.z = z;
  }
  run.charges--;
  run.puff = at;
  run.puffUntil = run.time + 3.5;
  if (run.untilLured <= run.time || run.lure !== run.level.call) lureGuard(run, at, run.contract === "story" ? 8 : 5.5);
  tell(run, "POP! Batman turns toward the noise.");
  return true;
}
export function step(run: Run, input: Input, dt: number) {
  if (run.phase !== "playing") return;
  run.time += dt;
  if (run.time >= run.limit) { run.phase = "timeout"; return; }
  run.sprint = input.sprint;
  movePlayer(run, input, dt);
  const range = distance(run.player, run.bat);
  const lure = run.untilLured > run.time ? run.lure : null;
  const fog = run.smokeUntil > run.time ? run.smoke : null;
  const angle = Math.abs(wrapAngle(heading(run.bat, run.player) - run.bat.yaw));
  const blackout = run.contract === "blackout";
  const vision = blackout ? 12.5 : 9.2;
  const inRange = range < vision && (angle < (blackout ? .70 : .64) || range < 1.45);
  const sight = inRange && lineClear(run.bat, run.player, gateOpen(run), run.level);
  const screened = fog && (distance(run.player, fog) < 3.8 || distance(run.bat, fog) < 3.2);
  run.visible = sight && !screened && !lure;
  const suspicionRate = run.visible ? (blackout ? .91 : .64) : -.54;
  run.alert = clamp(run.alert + suspicionRate * dt, 0, 1);
  if (run.visible && run.alert > .22) {
    run.investigate = { ...run.player };
    run.investigateUntil = run.time + 5;
  } else if (!lure && !screened && run.sprint && run.motion > 1 && range < (blackout ? 8 : 6.5) &&
    (range < 2.7 || lineClear(run.bat, run.player, gateOpen(run), run.level))) {
    run.investigate = { ...run.player };
    run.investigateUntil = run.time + 3;
  }
  run.peak = Math.max(run.peak, run.alert);
  if ((run.visible && (range < .65 || run.alert >= 1)) || (lure && range < .52 && sight)) { run.phase = "caught"; return; }
  const tracking = run.investigate && run.time < run.investigateUntil;
  let loop = run.level.patrols[run.patrol];
  const point = ([x, z]: readonly [number, number]) => ({ x: x * CELL, z: z * CELL });
  const beat = point(loop[run.patrolIndex]);
  if (!tracking && !lure && distance(run.bat, beat) < .22 && ++run.patrolIndex >= loop.length) {
    // A finished round is never followed by the same one, unless the level has only one.
    const others = run.level.patrols.length - 1;
    if (others) run.patrol = (run.patrol + 1 + Math.floor(nextRandom(run.random) * others)) % (others + 1);
    run.patrolIndex = 0;
    loop = run.level.patrols[run.patrol];
  }
  const goal = lure ?? (tracking ? run.investigate! : point(loop[run.patrolIndex]));
  const speed = lure ? 2.85 : blackout ? 2.45 : 1.94;
  if (distance(run.bat, goal) > .12) run.batTravel += walk(run, run.bat, goal, speed * (run.visible ? 1.33 : 1), dt);
  else if (tracking || lure) run.bat.yaw += .8 * dt;
  if (run.rescued && distance(run.harley, run.player) > 1.55) {
    run.escort += walk(run, run.harley, run.player, blackout ? 3.5 : 4.15, dt);
  }
}
export function getScore(run: Run) {
  const time = Math.max(0, Math.floor((run.limit - run.time) * 8));
  const stealth = Math.round(650 * (1 - run.peak));
  const cards = run.cards * 200;
  return { time, stealth, cards, total: time + stealth + cards };
}
