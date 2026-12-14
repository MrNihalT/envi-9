export type Point = { x: number; z: number };
export type Phase = "title" | "playing" | "paused" | "won" | "caught" | "late";
export type Mode = "theatre" | "arcade" | "daily";
export type TargetKind = "pass" | "prop" | "panel" | "card" | "exit" | "lights";
export type Target = Point & { id: string; kind: TargetKind };
type Patrol = { route: Point[]; speed: number; camera?: boolean };
export const SIZE = 13;
export const NAMES: Record<Mode, string> = { theatre: "Monarch Theatre", arcade: "Amusement Mile", daily: "Daily caper" };
export const TARGET_LABEL: Record<TargetKind, string> = {
  pass: "Take backstage pass", prop: "Pick up confetti bomb", panel: "Plant confetti bomb",
  card: "Pocket calling card", exit: "Leave through the getaway", lights: "Dim stage lights",
};
const theatres = [
  [ "#############", "#..k.....p..#", "#.##.###.##.#", "#.....#....c#", "#.###.#.##..#",
    "#..c..#.....#", "#.....m.....#", "#.##.###.##.#", "#....s..#...#", "#..##...#.#.#",
    "#..c........#", "#x.....@....#", "#############" ],
  [ "#############", "#....m......#", "#.##...###p.#", "#...c..#....#", "#..###.#.##.#",
    "#......#...k#", "#.###....#..#", "#...#.#..#c.#", "#s..#...###.#", "#..##.#.....#",
    "#.....#.c...#", "#x....@.....#", "#############" ],
] as const;
const codes: Record<string, TargetKind> = { k: "pass", p: "prop", m: "panel", c: "card", x: "exit", s: "lights" };
const pos = (x: number, z: number): Point => ({ x, z });
const routes: Patrol[][] = [
  [
    { route: [pos(5, 6), pos(11, 6), pos(11, 3), pos(7, 3), pos(7, 6)], speed: 1.55 },
    { route: [pos(3, 3), pos(3, 3)], speed: 0, camera: true },
  ],
  [
    { route: [pos(7, 6), pos(8, 6), pos(6, 6), pos(6, 1), pos(6, 6)], speed: 1.85 },
    { route: [pos(10, 5), pos(10, 5)], speed: 0, camera: true },
    { route: [pos(3, 10), pos(3, 10)], speed: 0, camera: true },
  ],
];
export type Mission = ReturnType<typeof makeMission>;
export function makeMission(mode: Mode, date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  const seed = Math.floor(Date.parse(day) / 86400000);
  const variant = mode === "daily" ? seed % 2 : Number(mode === "arcade");
  const mirror = mode === "daily" && seed % 4 < 2;
  const grid = theatres[variant].map(row => mirror ? [...row].reverse().join("") : row);
  const targets: Target[] = [];
  let start = pos(6, 11);
  grid.forEach((line, z) => [...line].forEach((code, x) => {
    const kind = codes[code];
    if (kind) targets.push({ x, z, kind, id: `${x},${z}` });
    if (code === "@") start = pos(x, z);
  }));
  const patrols = routes[variant].map(patrol => ({
    ...patrol,
    route: patrol.route.map(({ x, z }) => pos(mirror ? SIZE - 1 - x : x, z)),
  }));
  return {
    mode, grid, start, targets, patrols, variant, seed: mode === "daily" ? seed : 0,
    key: mode === "daily" ? `daily-${day}` : mode,
    label: mode === "daily" ? `Daily · ${day}` : NAMES[mode],
    limit: mode === "theatre" ? 105 : mode === "arcade" ? 95 : 85,
    charges: mode === "theatre" ? 3 : 2,
  };
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (value: number, max = 1) => Math.max(0, Math.min(max, value));
export function wall(mission: Mission, x: number, z: number) {
  const tile = mission.grid[Math.floor(z + .5)]?.[Math.floor(x + .5)];
  return !tile || tile === "#";
}
export function clearLine(mission: Mission, a: Point, b: Point) {
  const segments = Math.ceil(distance(a, b) * 9);
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    if (wall(mission, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
  }
  return true;
}
function free(mission: Mission, x: number, z: number) {
  return !wall(mission, x - .23, z - .23) && !wall(mission, x + .23, z - .23)
    && !wall(mission, x - .23, z + .23) && !wall(mission, x + .23, z + .23);
}
export const HALF_ANGLE = .55;
export type Guard = { x: number; z: number; angle: number; leg: number; patrol: Patrol; index: number; wait: number };
export type Run = {
  mission: Mission; phase: Phase; player: Point; facing: number; moving: boolean; time: number;
  alert: number; peak: number; seen: boolean; guards: Guard[]; used: Set<string>;
  pass: boolean; prop: boolean; planted: boolean; cards: number; charges: number; blackout: number;
  smoke: { at: Point; until: number } | null; action: Target | null; progress: number; finale: number;
};
export function makeRun(mission: Mission): Run {
  return {
    mission, phase: "title", player: { ...mission.start }, facing: Math.PI, moving: false, time: 0,
    alert: 0, peak: 0, seen: false, used: new Set(), pass: false, prop: false, planted: false, cards: 0,
    charges: mission.charges, blackout: 0, smoke: null, action: null, progress: 0, finale: 0,
    guards: mission.patrols.map((patrol, index) => ({ ...patrol.route[0], angle: 0, leg: 1, index, patrol, wait: 1.2 })),
  };
}
export function sightRange(run: Run, guard: Guard) {
  const range = guard.patrol.camera ? 3.1 : 4.3;
  return run.blackout > run.time ? range * .48 : range;
}
export function sees(run: Run, guard: Guard) {
  const dx = run.player.x - guard.x, dz = run.player.z - guard.z;
  const d = Math.hypot(dx, dz);
  if (d > sightRange(run, guard) || !clearLine(run.mission, guard, run.player)) return false;
  if (!guard.patrol.camera && d < .62) return true;
  if (run.smoke && distance(run.player, run.smoke.at) < 1.3) return false;
  return (dx * Math.sin(guard.angle) + dz * Math.cos(guard.angle)) >= Math.cos(HALF_ANGLE) * d;
}
export function available(run: Run, target: Target) {
  if (run.used.has(target.id)) return false;
  if (target.kind === "panel") return run.pass && run.prop;
  if (target.kind === "exit") return run.planted;
  return true;
}
export function nearby(run: Run) {
  return run.mission.targets
    .filter(target => !run.used.has(target.id) && distance(target, run.player) < .77 && clearLine(run.mission, run.player, target))
    .sort((a, b) => distance(a, run.player) - distance(b, run.player))[0];
}
export function interact(run: Run) {
  if (run.phase !== "playing" || run.finale || run.action || run.seen) return;
  const target = nearby(run);
  if (target && available(run, target)) { run.action = target; run.progress = 0; }
}
export function smoke(run: Run) {
  if (run.phase !== "playing" || run.finale || !run.charges || run.smoke) return;
  run.charges--;
  run.smoke = { at: { ...run.player }, until: run.time + 3.2 };
}
function complete(run: Run, target: Target) {
  run.used.add(target.id);
  switch (target.kind) {
    case "pass": run.pass = true; break;
    case "prop": run.prop = true; break;
    case "panel": run.planted = true; break;
    case "card": run.cards++; break;
    case "lights": run.blackout = run.time + 12; break;
    case "exit": run.finale = 1.2; break;
  }
  run.action = null;
}
function patrol(run: Run, guard: Guard, dt: number) {
  if (guard.patrol.camera) {
    guard.angle = Math.sin(run.time * .9 + guard.index * 2 + run.mission.seed % 7) * 1.45;
    return;
  }
  const next = guard.patrol.route[guard.leg];
  const d = distance(guard, next);
  if (d < .025) {
    guard.leg = (guard.leg + 1) % guard.patrol.route.length;
    guard.wait = .65;
    return;
  }
  const angle = Math.atan2(next.x - guard.x, next.z - guard.z);
  const difference = Math.atan2(Math.sin(angle - guard.angle), Math.cos(angle - guard.angle));
  guard.angle += difference * (1 - Math.exp(-9 * dt));
  if (guard.wait > 0) { guard.wait -= dt; return; }
  const step = Math.min(d, guard.patrol.speed * dt);
  guard.x += (next.x - guard.x) * step / d;
  guard.z += (next.z - guard.z) * step / d;
}

export function stepRun(run: Run, input: Point, dt: number) {
  if (run.phase !== "playing") return;
  if (run.finale > 0) {
    run.finale -= dt;
    if (run.finale <= 0) run.phase = "won";
    return;
  }
  run.time += dt;
  if (run.time >= run.mission.limit) { run.phase = "late"; return; }
  if (run.smoke && run.smoke.until <= run.time) run.smoke = null;
  const length = Math.hypot(input.x, input.z);
  run.moving = length > .04;
  if (run.moving) {
    const speed = 3.65 * dt / Math.max(1, length);
    const p = run.player;
    if (free(run.mission, p.x + input.x * speed, p.z)) p.x += input.x * speed;
    if (free(run.mission, p.x, p.z + input.z * speed)) p.z += input.z * speed;
    run.facing = Math.atan2(input.x, input.z);
  }
  for (const guard of run.guards) patrol(run, guard, dt);
  run.seen = run.guards.some(guard => sees(run, guard));
  run.alert = clamp(run.alert + dt * (run.seen ? .77 : -.46));
  run.peak = Math.max(run.peak, run.alert);
  if (run.alert >= 1) { run.phase = "caught"; return; }
  if (run.action) {
    if (run.moving || run.seen) {
      run.action = null; run.progress = 0;
    } else {
      const duration = run.action.kind === "panel" ? 1.6 : .35;
      run.progress = clamp(run.progress + dt / duration);
      if (run.progress >= 1) complete(run, run.action);
    }
  }
}
export function score(run: Run) {
  const speed = Math.max(0, Math.floor((run.mission.limit - run.time) * 10));
  const stealth = Math.round(650 * (1 - run.peak));
  const cards = run.cards * 180;
  const tricks = run.charges * 60 + (run.blackout > 0 ? 100 : 0);
  return { total: speed + stealth + cards + tricks, speed, stealth, cards, tricks };
}
