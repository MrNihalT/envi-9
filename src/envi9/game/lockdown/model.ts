export const CELL = 2.65;
export const PLAN = [
  "###############",
  "#....#.H.#....#",
  "#.....#.#.....#",
  "#.#...#G#.#...#",
  "#..c.....L..K.#",
  "#.....#.#.....#",
  "###.###.###.###",
  "#.....#.#.....#",
  "#...#.#.#...#.#",
  "#..F.......c..#",
  "#.....#.#.....#",
  "###.###.###.###",
  "#.....#@......#",
  "#X..c.........#",
  "###############",
];

export type Point = { x: number; z: number };
type Phase = "playing" | "paused" | "won" | "caught" | "timeout";
export type Contract = "story" | "blackout";
export type Gadget = "pop" | "fog";
export const KIT = {
  pop: { name: "Flag gun", action: "Decoy", cooldown: 1.15 },
  fog: { name: "Pocket fog", action: "Fog", cooldown: 1.6 },
} as const;
export const CONTRACTS = {
  story: { limit: 240, charges: 4, fog: 3 },
  blackout: { limit: 165, charges: 2, fog: 1 },
};
export type Task = Point & { kind: string; name: string; id: number };
export type Input = { forward: number; strafe: number; sprint: boolean };
const labels: Record<string, string> = {
  F: "Restore cell power", K: "Take the Cell 09 key", L: "Send a false call to West Ward",
  H: "Free Harley", X: "Escape with Harley", c: "Collect calling card",
};
const cell = (x: number, z: number): Point => ({ x: x * CELL, z: z * CELL });
export const TASKS: Task[] = [];
PLAN.forEach((row, z) => [...row].forEach((kind, x) => {
  if (labels[kind]) TASKS.push({ ...cell(x, z), kind, name: labels[kind], id: z * PLAN[0].length + x });
}));
const rescuePoint = TASKS.find(task => task.kind === "H")!;
export const falseCall = cell(3, 4);
const patrol = [cell(11, 8), cell(11, 4), cell(8, 4), cell(7, 8), cell(6, 9), cell(3, 9), cell(3, 4), cell(7, 4), cell(7, 9)];
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const roundCell = (value: number) => Math.floor(value / CELL + .5);
export const heading = (from: Point, to: Point) => Math.atan2(from.x - to.x, from.z - to.z);
export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
export function blocked(x: number, z: number, gate: boolean) {
  const tile = PLAN[roundCell(z)]?.[roundCell(x)];
  return !tile || tile === "#" || tile === "G" && !gate;
}
export function lineClear(a: Point, b: Point, gate: boolean) {
  const steps = Math.ceil(distance(a, b) / .22);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (blocked(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, gate)) return false;
  }
  return true;
}

/** Grid navigation is only recalculated when the destination changes or a door opens. */
export function route(from: Point, to: Point, gate: boolean): Point[] {
  if (lineClear(from, to, gate)) return [to];
  const width = PLAN[0].length;
  const start = roundCell(from.z) * width + roundCell(from.x);
  const end = roundCell(to.z) * width + roundCell(to.x);
  const previous = new Int16Array(width * PLAN.length).fill(-1);
  previous[start] = start;
  const queue = [start];
  for (let i = 0; i < queue.length && previous[end] < 0; i++) {
    const n = queue[i], x = n % width, z = Math.floor(n / width);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = (z + dz) * width + x + dx;
      if (previous[next] !== -1 || blocked((x + dx) * CELL, (z + dz) * CELL, gate)) continue;
      previous[next] = n;
      queue.push(next);
    }
  }
  if (previous[end] < 0) return [];
  const result = [to];
  for (let n = end; n !== start; n = previous[n]) result.push(cell(n % width, Math.floor(n / width)));
  result.push(cell(start % width, Math.floor(start / width)));
  return result.reverse();
}
type Walker = Point & { yaw: number; path: Point[]; goal: Point | null; replansAt: number };
export type Run = {
  phase: Phase; contract: Contract; time: number; limit: number; player: Point; yaw: number; pitch: number;
  motion: number; sprint: boolean; power: boolean; key: boolean; rescued: boolean;
  alert: number; peak: number; visible: boolean; cards: number; used: Set<number>;
  bat: Walker; harley: Walker; patrolIndex: number; investigate: Point | null; investigateUntil: number;
  batTravel: number;
  tricked: boolean; untilLured: number; lureDuration: number; lure: Point | null; assisted: boolean; escort: number;
  kit: Gadget; lastGadget: Gadget; equippedAt: number; charges: number; fogCharges: number;
  puff: Point | null; puffUntil: number; smoke: Point | null; smokeUntil: number;
  gadgetTime: number; message: string; messageUntil: number;
};
export function makeRun(contract: Contract = "story"): Run {
  const settings = CONTRACTS[contract];
  return {
    phase: "playing", contract, limit: settings.limit, time: 0, player: cell(7, 12),
    yaw: 0, pitch: 0, motion: 0, sprint: false, power: false, key: false, rescued: false,
    alert: 0, peak: 0, visible: false, cards: 0, used: new Set(),
    bat: { ...patrol[0], yaw: 0, path: [], goal: null, replansAt: 0 },
    harley: { x: rescuePoint.x, z: rescuePoint.z, yaw: Math.PI, path: [], goal: null, replansAt: 0 },
    patrolIndex: 1, investigate: null, investigateUntil: 0, batTravel: 0,
    tricked: false, untilLured: 0, lureDuration: 1, lure: null, assisted: false, escort: 0,
    kit: "pop", lastGadget: "pop", equippedAt: -5, charges: settings.charges, fogCharges: settings.fog,
    puff: null, puffUntil: 0, smoke: null, smokeUntil: 0, gadgetTime: -5,
    message: "", messageUntil: 0,
  };
}
export function restartRun(previous: Run, fresh: boolean) {
  const run = makeRun(previous.contract);
  if (fresh || previous.contract !== "story" || !previous.key || previous.phase === "won") return run;
  run.player = cell(12, 4);
  run.yaw = Math.PI / 2;
  run.bat = { ...falseCall, yaw: Math.PI, path: [], goal: null, replansAt: 0 };
  run.key = true;
  run.assisted = true;
  run.used.add(TASKS.find(task => task.kind === "K")!.id);
  tell(run, "Checkpoint · Key kept. Use the intercom outside Records.");
  return run;
}
export const gateOpen = ({ key, power, tricked, contract }: Pick<Run, "key" | "power" | "tricked" | "contract">) =>
  key && tricked && (contract === "story" || power);
export function nextObjective(run: Pick<Run, "contract" | "power" | "key" | "tricked" | "rescued">) {
  if (!run.key) return { kind: "K", room: "Records", task: "Find the Cell 09 key" };
  if (run.contract === "blackout" && !run.power) return { kind: "F", room: "Maintenance", task: "Restore the power relay" };
  if (!run.tricked) return { kind: "L", room: "Intercom", task: "Lure Batman to West Ward" };
  if (!run.rescued) return { kind: "H", room: "Holding", task: "Free Harley from Cell 09" };
  return { kind: "X", room: "Garage", task: "Get Harley to the exit" };
}
const forward = (yaw: number): Point => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });
function movePlayer(run: Run, input: Input, dt: number) {
  const f = forward(run.yaw);
  const norm = Math.max(1, Math.hypot(input.forward, input.strafe));
  const speed = (run.sprint ? 4.55 : 2.85) * dt / norm;
  const dx = (f.x * input.forward - f.z * input.strafe) * speed;
  const dz = (f.z * input.forward + f.x * input.strafe) * speed;
  const p = run.player;
  const canMove = (x: number, z: number) => {
    for (const a of [-.29, .29]) for (const b of [-.29, .29]) {
      if (blocked(x + a, z + b, gateOpen(run))) return false;
    }
    return true;
  };
  const before = { ...p };
  if (canMove(p.x + dx, p.z)) p.x += dx;
  if (canMove(p.x, p.z + dz)) p.z += dz;
  run.motion = distance(before, p) / dt;
}
export function patrolSense(run: Run) {
  const range = distance(run.player, run.bat);
  const open = range < 14 && lineClear(run.player, run.bat, gateOpen(run));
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
    actor.path = route(actor, goal, gateOpen(run));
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
  for (const task of TASKS) {
    if (task.kind === "F" && run.contract === "story") continue;
    if (run.used.has(task.id)) continue;
    const d = distance(run.player, task);
    const facing = dir.x * (task.x - run.player.x) + dir.z * (task.z - run.player.z);
    const relaxedAim = run.contract === "story" && task.kind !== "c";
    if (d > nearest || (d > (relaxedAim ? 1.8 : 1.1) && facing < d * (relaxedAim ? .13 : .40)) ||
      !lineClear(run.player, task, gateOpen(run))) continue;
    nearest = d; best = task;
  }
  return best;
}
export function interact(run: Run) {
  if (run.phase !== "playing") return;
  const task = targetAt(run);
  if (!task) return;
  if (task.kind === "F" && !run.key) return tell(run, "The relay is locked. Find the Cell 09 key in Records.");
  if (task.kind === "L") {
    if (!run.key) return tell(run, "Find the Cell 09 key in Records before making the call.");
    if (run.contract === "blackout" && !run.power) return tell(run, "The intercom needs power from Maintenance.");
    if (run.untilLured > run.time && run.lure === falseCall) return tell(run, "Batman is already checking West Ward. Head for Cell 09.");
    run.tricked = true;
    lureGuard(run, falseCall, run.contract === "story" ? 28 : 13);
    return tell(run, "Batman’s heading west. Go through Holding and free Harley.");
  }
  if (task.kind === "H" && !gateOpen(run)) return tell(run, "Get the key and send Batman to West Ward first.");
  if (task.kind === "X") {
    if (!run.rescued) return tell(run, "Harley is still in the holding cell.");
    const arrivalRadius = run.contract === "story" ? 6 : 4;
    if (distance(run.player, run.harley) > arrivalRadius || !lineClear(run.harley, task, gateOpen(run))) {
      return tell(run, "Stay by the exit. Harley is on her way.");
    }
    run.phase = "won";
    return;
  }
  run.used.add(task.id);
  if (task.kind === "F") { run.power = true; tell(run, "Power restored. Find the intercom outside Records."); }
  if (task.kind === "K") {
    run.key = true;
    tell(run, run.contract === "story" ? "Cell key secured. Tap the intercom outside Records to lure Batman away." : "Cell key secured. Restore the relay in Maintenance.");
  }
  if (task.kind === "H") {
    run.rescued = true;
    if (run.contract === "story" && run.lure === falseCall) {
      run.untilLured = Math.max(run.untilLured, run.time + 16);
    }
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
    if (blocked(x, z, gateOpen(run))) break;
    at.x = x; at.z = z;
  }
  run.charges--;
  run.puff = at;
  run.puffUntil = run.time + 3.5;
  if (run.untilLured <= run.time || run.lure !== falseCall) lureGuard(run, at, run.contract === "story" ? 8 : 5.5);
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
  const vision = blackout ? 12.5 : 7.5;
  const inRange = range < vision && (angle < (blackout ? .70 : .59) || range < 1.45);
  const sight = inRange && lineClear(run.bat, run.player, gateOpen(run));
  const screened = fog && (distance(run.player, fog) < 3.8 || distance(run.bat, fog) < 3.2);
  run.visible = sight && !screened && !lure;
  const suspicionRate = run.visible ? (blackout ? .91 : .44) : -.54;
  run.alert = clamp(run.alert + suspicionRate * dt, 0, 1);
  if (run.visible && run.alert > .22) {
    run.investigate = { ...run.player };
    run.investigateUntil = run.time + 5;
  } else if (!lure && !screened && run.sprint && run.motion > 1 && range < (blackout ? 8 : 5.5) &&
    (range < 2.7 || lineClear(run.bat, run.player, gateOpen(run)))) {
    run.investigate = { ...run.player };
    run.investigateUntil = run.time + 3;
  }
  run.peak = Math.max(run.peak, run.alert);
  if ((run.visible && (range < .65 || run.alert >= 1)) || (lure && range < .52 && sight)) { run.phase = "caught"; return; }
  const tracking = run.investigate && run.time < run.investigateUntil;
  if (!tracking && !lure && distance(run.bat, patrol[run.patrolIndex]) < .22) run.patrolIndex = (run.patrolIndex + 1) % patrol.length;
  const goal = lure ?? (tracking ? run.investigate! : patrol[run.patrolIndex]);
  const speed = lure ? 2.85 : blackout ? 2.45 : 1.64;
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
