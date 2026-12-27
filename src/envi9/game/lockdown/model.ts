import { doorAt, doorInWay, hangDoors, stepDoors, toggleDoor } from "./doors.ts";
import { command as commandHarley, stepHarley } from "./escort.ts";
import { keepApart, lureBatman, makeNoise, natureOf, placeBatman, stepBatman, stepCamera, stepOrderly } from "./guards.ts";
import type { Contract, Level, Task, TaskKind } from "./level.ts";
import { movePlayer, peekSide, type Input } from "./movement.ts";
import { blockedAt, findRoute, flood, settle, sightClear, type Way } from "./nav.ts";
import { levelFor } from "./nights.ts";
import { limitFor } from "./score.ts";
import { NOISE, RACKET, soundRange } from "./senses.ts";
import { at, clamp, distance, forward, heading, nextRandom, tileOf, wrapAngle, type Point } from "./space.ts";
import { footpath, passage, roomAt, roomOf, say, stopOf, tell, type Run } from "./state.ts";

export { CELL, clamp, distance, heading, wrapAngle, type Point } from "./space.ts";
export { levelFor, NIGHTS } from "./nights.ts";
export type { Contract, Level, Task } from "./level.ts";
export { eyeHeight, PLAYER_RADIUS, SPEED, type Input } from "./movement.ts";
export { REASONS, type Reason } from "./senses.ts";
export { gateOpen, litAt, passage, roomAt, type Gadget, type Mood, type Run } from "./state.ts";
export { getScore, scoreOf } from "./score.ts";

export const KIT = {
  pop: { name: "Flag gun", action: "Decoy", cooldown: 1.15 },
  fog: { name: "Pocket fog", action: "Fog", cooldown: 1.6 },
} as const;
export const CONTRACTS = {
  story: { charges: 3, fog: 2, decoy: 8, cloud: 7 },
  blackout: { charges: 2, fog: 1, decoy: 5.5, cloud: 5.8 },
} as const;
/** The intercom works twice a run, and the second call holds Batman for less time. */
export const CALLS = { most: 2, seconds: { story: 18, blackout: 13 }, repeat: .3 } as const;

/** Night 1 on its own: the original ward, with the helpers that take no level. */
const OLD_WARD = levelFor(1);
export const PLAN = OLD_WARD.plan;
export const TASKS = OLD_WARD.stops;
export const falseCall = OLD_WARD.call;
export const blocked = (x: number, z: number, way: Way, level = OLD_WARD) => blockedAt(level, x, z, way);
export const lineClear = (a: Point, b: Point, way: Way, level = OLD_WARD) => sightClear(level, a, b, way);
export const route = (from: Point, to: Point, way: Way, level = OLD_WARD) => findRoute(level, from, to, way);

export function makeRun(contract: Contract = "story", night: number | Level = 1, seed = 1): Run {
  const level = typeof night === "number" ? levelFor(night) : night;
  const kit = CONTRACTS[contract];
  const walker = { yaw: 0, look: 0, path: [], goal: null, replansAt: 0, paces: 0, speed: 0 };
  const calm = { alert: 0, visible: false, spotted: false };
  const run: Run = {
    level, phase: "playing", contract, time: 0, limit: limitFor(level, contract), random: { seed },
    player: { ...level.start }, yaw: 0, pitch: 0, velocity: { x: 0, z: 0 }, motion: 0, sprint: false, crouched: false, stance: 0, lean: 0, paces: 0, light: false,
    key: false, power: false, camerasOff: false, rescued: false, used: new Set(), cards: 0, doors: [], shut: new Set(), sealed: new Set(), racket: 0, pushing: 0, checkpoint: null, assisted: false,
    alert: 0, visible: false, spotted: false, reason: null, heardUntil: 0, spottings: 0, exposed: 0,
    bat: { ...level.start, ...walker, loop: 0, beat: 0 }, passed: [], mood: "patrol", moodSince: 0, rushing: false, focus: null, spots: [], waitUntil: 0,
    staff: (level.orderlies ?? []).map((loop, i) => ({ ...at(...loop[0]), ...walker, loop: i, beat: 1 % loop.length, ...calm, state: "patrol" as const, until: 0, radioAt: 0, focus: null })),
    cams: level.cameraSpots.map(spot => ({ ...spot, ...calm, quietUntil: 0 })), alarmUntil: 0,
    harley: { ...level.cell, ...walker, yaw: Math.PI }, waiting: false, low: false,
    tricked: false, calls: 0, traced: false, guarded: false, untilLured: 0, lureDuration: 1, lure: null,
    kit: "pop", lastGadget: "pop", equippedAt: -5, charges: kit.charges, fogCharges: kit.fog, gadgetTime: -5,
    puff: null, puffUntil: 0, smoke: null, smokeUntil: 0,
    message: "", messageUntil: 0, cue: { who: "", text: "", id: 0, until: 0 },
  };
  hangDoors(run);
  placeBatman(run);
  return run;
}
/** A retry gets a new seed, drawn from the last one, so Batman does not repeat himself. */
export function restartRun(previous: Run, fresh: boolean) {
  const run = makeRun(previous.contract, previous.level, Math.floor(nextRandom(previous.random) * 2 ** 31));
  const saved = previous.checkpoint;
  if (fresh || !saved || previous.phase === "won") return run;
  Object.assign(run, { key: saved.key, power: saved.power, camerasOff: saved.camerasOff, cards: saved.cards, yaw: saved.yaw, assisted: true, checkpoint: saved });
  run.used = new Set(saved.used);
  run.player = { ...saved.player };
  settle(run.level, run.player, .32, passage(run));
  if (saved.used.some(id => id === stopOf(run, "G")?.id)) { run.rescued = true; closeShutters(run); }
  placeBatman(run);
  tell(run, `Checkpoint · ${nextObjective(run).task}.`);
  return run;
}

const OBJECTIVES: Record<string, string> = {
  K: "Find the Cell 09 key", F: "Restore the power relay", S: "Switch off the cameras", G: "Unlock Cell 09 and free Harley", X: "Get Harley to the exit",
};
/** Tonight's main tasks in order. Blackout always needs the relay before the cell opens. */
export function tasksOf({ level, contract }: Pick<Run, "level" | "contract">) {
  const list: TaskKind[] = [...level.tasks];
  if (contract === "blackout" && !list.includes("F")) list.splice(list.indexOf("G"), 0, "F");
  return list;
}
export function nextObjective(run: Pick<Run, "level" | "contract" | "power" | "key" | "camerasOff" | "rescued">) {
  const done: Partial<Record<TaskKind, boolean>> = { K: run.key, F: run.power, S: run.camerasOff, G: run.rescued };
  const kind = tasksOf(run).find(task => !done[task]) ?? "X";
  return { kind, room: roomOf(run, kind), task: OBJECTIVES[kind] };
}
/** Which side a lean would help on right now, for the touch button. */
export const cornerSide = (run: Run) => peekSide(run, passage(run));

/** Whether the wall or door between the two is about to stop hiding them, within the next second or so. */
function aboutToMeet({ level, player, velocity, bat }: Run, way: Way) {
  const ahead = (from: Point, x: number, z: number) => {
    const to = { x: from.x + x, z: from.z + z };
    return blockedAt(level, to.x, to.z, way) ? from : to;
  };
  const f = forward(bat.yaw), step = bat.speed * 1.1;
  const his = [bat, ahead(bat, f.x * step / 2, f.z * step / 2), ahead(bat, f.x * step, f.z * step), ...bat.path.slice(0, 2).filter(p => distance(p, bat) < 3.2)];
  const mine = [player, ahead(player, velocity.x * .3, velocity.z * .3), ahead(player, velocity.x * .6, velocity.z * .6), ahead(player, velocity.x * 1.1, velocity.z * 1.1)];
  return his.some(a => mine.some(b => sightClear(level, a, b, way)));
}
export function patrolSense(run: Run) {
  const range = distance(run.player, run.bat);
  // The warning always reaches further than his eyes do, whatever the night, the mode or his mood.
  const reach = natureOf(run).range + 2, way = passage(run);
  const open = range < Math.max(14, reach) && sightClear(run.level, run.player, run.bat, way);
  const bearing = wrapAngle(run.yaw - heading(run.player, run.bat));
  const close = range < (open ? 5.5 : 3.1);
  const near = range < (open ? Math.max(10.5, reach) : 6.4) || !open && range < reach + 2 && aboutToMeet(run, footpath(run));
  const direction = !open ? null : Math.abs(bearing) < Math.PI / 4 ? "ahead" :
    Math.abs(bearing) > 3 * Math.PI / 4 ? "behind" : bearing > 0 ? "right" : "left";
  return { range, open, bearing, direction, strength: close ? 2 : near ? 1 : 0 };
}
export function targetAt(run: Run) {
  const dir = forward(run.yaw), tasks = tasksOf(run);
  let best: Task | undefined;
  let nearest = 2.25;
  for (const task of run.level.stops) {
    if (task.kind === "F" && !tasks.includes("F") || run.used.has(task.id)) continue;
    const d = distance(run.player, task);
    const facing = dir.x * (task.x - run.player.x) + dir.z * (task.z - run.player.z);
    const relaxedAim = run.contract === "story" && task.kind !== "c";
    if (d > nearest || (d > (relaxedAim ? 1.8 : 1.1) && facing < d * (relaxedAim ? .13 : .40)) ||
      !sightClear(run.level, run.player, task, passage(run))) continue;
    nearest = d; best = task;
  }
  return best;
}
export function interact(run: Run) {
  if (run.phase !== "playing") return;
  const task = targetAt(run);
  if (!task) return workDoor(run);
  const { kind } = task;
  if (kind === "F" && !run.key) return tell(run, `The relay is locked. Find the Cell 09 key in ${roomOf(run, "K")}.`);
  if (kind === "S" && !run.key) return tell(run, `The console is locked. Find the Cell 09 key in ${roomOf(run, "K")}.`);
  if (kind === "L") return callBatman(run);
  if (kind === "G") {
    if (!run.key) return tell(run, `Cell 09 is locked. The key is in ${roomOf(run, "K")}.`);
    const missing = nextObjective(run);
    if (missing.kind === "F") return tell(run, `You have the key. Restore gate power in ${missing.room}.`);
    if (missing.kind === "S") return tell(run, `Cameras cover the gate. Switch them off in ${missing.room}.`);
  }
  if (kind === "X") {
    if (!run.rescued) return tell(run, "Harley is still in the holding cell.");
    const arrivalRadius = run.contract === "story" ? 6 : 4;
    if (distance(run.player, run.harley) > arrivalRadius || !sightClear(run.level, run.harley, task, passage(run))) {
      return tell(run, run.waiting ? "Harley is still waiting. Call her with G." : "Stay by the exit. Harley is on her way.");
    }
    run.phase = "won";
    return;
  }
  run.used.add(task.id);
  if (kind === "c") { run.cards++; return tell(run, "+200 · Calling card"); }
  if (kind === "K") run.key = true;
  if (kind === "F") run.power = true;
  if (kind === "S") { run.camerasOff = true; for (const camera of run.cams) camera.alert = 0; }
  const next = () => roomOf(run, nextObjective(run).kind);
  if (kind === "K") tell(run, `Key secured. Next: ${next()}.`);
  if (kind === "F") tell(run, `Power restored. Next: ${next()}.`);
  if (kind === "S") tell(run, `Cameras off. Next: ${next()}.`);
  if (kind === "G") {
    run.rescued = true;
    const closed = closeShutters(run);
    say(run, "Harley", "About time, puddin’!");
    tell(run, closed ? "Lockdown! Shutters are closing. Check the map for a new way to the garage." : `Lead Harley to the ${roomOf(run, "X")}. She can wait or follow.`);
  }
  if (run.contract === "story") run.checkpoint = {
    player: { ...run.player }, yaw: run.yaw, used: [...run.used], key: run.key, power: run.power, camerasOff: run.camerasOff, cards: run.cards,
  };
}
/** Opens or closes the door in front. Crouching does it without a sound. */
function workDoor(run: Run) {
  const id = doorAt(run);
  if (id < 0) return;
  const carry = toggleDoor(run, id, run.crouched);
  if (!carry) return tell(run, "Someone is standing in the doorway.");
  makeNoise(run, run.level.doors[id], carry);
}
/** What pressing Interact would do right now, in words. */
export function promptFor(run: Run) {
  const target = targetAt(run);
  if (target) return target.kind === "G" && nextObjective(run).kind !== "G" ? "Inspect Cell 09" : (target.kind === "F" || target.kind === "S") && !run.key ? `Inspect the locked ${target.kind === "F" ? "relay" : "console"}` : target.name;
  const id = doorAt(run);
  return id < 0 ? "" : `${run.doors[id].open ? "Close" : "Open"} the door${run.crouched ? " quietly" : ""}`;
}
/** Walking into a closed door shoves it open, with the noise that makes. */
function shoulder(run: Run, input: Input, dt: number) {
  const dir = forward(run.yaw), dx = dir.x * input.forward - dir.z * input.strafe, dz = dir.z * input.forward + dir.x * input.strafe;
  const id = Math.hypot(dx, dz) > .3 ? doorInWay(run, run.player, dx, dz, .52) : -1;
  run.pushing = id < 0 ? 0 : run.pushing + dt;
  if (run.pushing < .22) return;
  run.pushing = 0;
  makeNoise(run, run.level.doors[id], toggleDoor(run, id, run.crouched) * (run.sprint ? 2 : 1));
}
function callBatman(run: Run) {
  if (!run.key) return tell(run, `Find the Cell 09 key in ${roomOf(run, "K")} before making the call.`);
  if (run.untilLured > run.time && run.lure === run.level.call) return tell(run, "Batman is already checking the false call.");
  if (run.calls >= CALLS.most) return tell(run, "The line is dead. Batman won’t fall for a third call.");
  const again = run.calls++ > 0;
  run.tricked = true;
  lureBatman(run, run.level.call, CALLS.seconds[run.contract] * (again ? CALLS.repeat : 1));
  tell(run, again ? "He’s suspicious. He’ll come looking for that phone." : `Batman’s heading for the ${roomAt(run.level, run.level.call)}. He’ll only fall for this once.`);
}
/**
 * Closes some of the level's shutters when the cell opens. Each one stays open unless every room, and the exit,
 * can still be reached with it down.
 */
export function closeShutters(run: Run) {
  const { level } = run, left = [...level.shutters ?? []], most = Math.min(3, left.length);
  const bodies: Point[] = [run.player, run.harley, run.bat, ...run.staff];
  let closed = 0;
  while (left.length && closed < most) {
    const [x, z] = left.splice(Math.floor(nextRandom(run.random) * left.length), 1)[0];
    const tile = z * level.width + x;
    if (run.sealed.has(tile) || bodies.some(p => tileOf(p.x) === x && tileOf(p.z) === z)) continue;
    run.sealed.add(tile);
    const steps = flood(level, stopOf(run, "X")!, footpath(run));
    const open = level.regions.every(region => region.doorway || region.tiles.some(t => steps[t] >= 0)) &&
      bodies.every(p => findRoute(level, p, stopOf(run, "X")!, footpath(run)).length > 0);
    if (open) { closed++; run.shut.add(tile); } else run.sealed.delete(tile);
  }
  return closed;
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
export function gadget(run: Run) {
  if (run.phase !== "playing" || !gadgetReady(run)) return false;
  run.gadgetTime = run.time;
  run.lastGadget = run.kit;
  if (run.kit === "fog") {
    run.fogCharges--;
    run.smoke = { ...run.player };
    run.smokeUntil = run.time + CONTRACTS[run.contract].cloud;
    run.alert *= .25;
    for (const watch of [...run.staff, ...run.cams]) watch.alert *= .25;
    tell(run, "Fog breaks sight. Use it to slip around the next corner.");
    return true;
  }
  const dir = forward(run.yaw), way = passage(run);
  const spot = { ...run.player };
  for (let d = .35; d < 6; d += .35) {
    const x = run.player.x + dir.x * d, z = run.player.z + dir.z * d;
    // A closed door is thinner than a step, so the way to the spot has to be clear too.
    if (blockedAt(run.level, x, z, way) || !sightClear(run.level, run.player, { x, z }, way)) break;
    spot.x = x; spot.z = z;
  }
  run.charges--;
  run.puff = spot;
  run.puffUntil = run.time + 3.5;
  const heard = soundRange(run.level, spot, run.bat, passage(run), NOISE.decoy) <= NOISE.decoy;
  if (heard && (run.untilLured <= run.time || run.lure !== run.level.call)) lureBatman(run, spot, CONTRACTS[run.contract].decoy);
  tell(run, heard ? "POP! Batman turns toward the noise." : "POP! Batman is too far away to hear it.");
  return true;
}
/** Asks Harley to wait, or to follow again. */
export const command = (run: Run) => commandHarley(run);

export function step(run: Run, input: Input, dt: number) {
  if (run.phase !== "playing") return;
  run.time += dt;
  if (run.time >= run.limit) { run.phase = "timeout"; return; }
  run.light = !!input.light;
  movePlayer(run, input, passage(run), dt);
  run.racket = clamp(run.racket + (run.sprint && run.motion > 3.4 ? dt : -2 * dt), 0, RACKET.free + RACKET.most / RACKET.grow);
  shoulder(run, input, dt);
  stepDoors(run, dt);
  stepBatman(run, dt);
  // Read afresh: Batman may just have ended the run.
  if ((run as Run).phase !== "playing") return;
  for (const guard of run.staff) stepOrderly(run, guard, dt);
  for (const camera of run.cams) stepCamera(run, camera, dt);
  run.staff.forEach((guard, i) => {
    keepApart(run, guard, run.bat);
    for (const other of run.staff.slice(i + 1)) keepApart(run, guard, other);
  });
  stepHarley(run, dt);
  if (run.visible || run.staff.some(guard => guard.visible) || run.cams.some(camera => camera.visible)) run.exposed += dt;
}
