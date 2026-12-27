import { openAhead } from "./doors.ts";
import type { Contract, Level } from "./level.ts";
import { headOf } from "./movement.ts";
import { findRoute, flood, settle, sightClear } from "./nav.ts";
import { echoOf, look, NOISE, soundRange, type Eye, type Sight } from "./senses.ts";
import { at, CELL, clamp, distance, heading, nextRandom, tileOf, wrapAngle, type Point } from "./space.ts";
import { footpath, litAt, passage, roomAt, say, stopOf, type Camera, type Guard, type Mood, type Orderly, type Run, type Walker, type Watch } from "./state.ts";

/** Batman, the orderlies and the cameras. Pure rules, stepped 60 times a second. */
type Nature = Sight & { walk: number; hurry: number; chase: number; hearing: number };
export const BATMAN: Record<Contract, Nature> = {
  story: { range: 9.4, half: .66, rate: .62, walk: 1.94, hurry: 3.1, chase: 4.95, hearing: 1 },
  blackout: { range: 11, half: .7, rate: .74, walk: 2.3, hurry: 3.5, chase: 5.3, hearing: 1.2 },
};
export const ORDERLY: Record<Contract, Nature> = {
  story: { range: 6.4, half: .56, rate: .5, walk: 1.35, hurry: 1.9, chase: 0, hearing: .75 },
  blackout: { range: 7.4, half: .6, rate: .62, walk: 1.6, hurry: 2.2, chase: 0, hearing: .9 },
};
export const CAMERA: Record<Contract, Sight> = {
  story: { range: 8.4, half: .36, rate: .62 }, blackout: { range: 9.4, half: .4, rate: .75 },
};
/** A distraction halves attention; it never closes anyone's eyes. */
const DISTRACTED = { range: .85, rate: .5 };
/** Suspicion lost each second out of sight. */
const CALM = .5, CALM_CHASE = .2;
/** How close Batman must get to end the run. */
export const GRAB = { touch: .65, chase: 1.15 } as const;

const LINES: Record<Mood, string> = {
  patrol: "", curious: "Who’s there?", investigate: "Show yourself.", chase: "Joker!", search: "You can’t hide from me.", return: "Not here. Moving on.",
};

export function natureOf(run: Run): Nature {
  const kind = BATMAN[run.contract], tune = run.level.batman ?? {};
  // After a second false call he knows someone is loose, and he stays sharp.
  const base = run.traced ? { ...kind, range: kind.range * 1.15, rate: kind.rate * 1.25, walk: kind.walk * 1.25 } : kind;
  return { ...base, range: base.range * (tune.sight ?? 1), rate: base.rate * (tune.notice ?? 1), walk: base.walk * (tune.pace ?? 1), hurry: base.hurry * (tune.pace ?? 1), hearing: base.hearing * (tune.hearing ?? 1) };
}

/** Metres between one footfall and the next. Faster walkers take longer steps. */
export const stepLength = (speed: number) => .66 + Math.max(0, speed - 2) * .21;
/** Moves along a route that is planned again only when the goal moves or the way is lost. */
export function walk(run: Run, actor: Walker, goal: Point, speed: number, dt: number) {
  if (run.time >= actor.replansAt && (!actor.goal || distance(actor.goal, goal) > .8 || !actor.path.length)) {
    actor.goal = { x: goal.x, z: goal.z };
    actor.path = findRoute(run.level, actor, goal, footpath(run));
    actor.replansAt = run.time + .35;
  }
  while (actor.path.length && distance(actor, actor.path[0]) < .095) actor.path.shift();
  if (!actor.path.length) return 0;
  const target = actor.path[0], d = distance(actor, target);
  face(actor, heading(actor, target), 10, dt);
  if (openAhead(run, actor, target)) return 0;
  const step = Math.min(d, speed * dt);
  actor.x += (target.x - actor.x) * step / d;
  actor.z += (target.z - actor.z) * step / d;
  settle(run.level, actor, .3, passage(run));
  actor.speed = speed; actor.paces += step / stepLength(speed);
  return step;
}
/** True when a shutter has cut off the way to the next stop, so the round should skip it. */
const lost = (run: Run, actor: Walker) => !actor.path.length && run.time < actor.replansAt;
function face(actor: Walker, yaw: number, speed: number, dt: number) {
  actor.yaw += wrapAngle(yaw - actor.yaw) * (1 - Math.exp(-speed * dt));
}
/** Turns the head towards an angle from the body, as far as a neck goes. */
function glance(actor: Walker, angle: number, dt: number) {
  const goal = clamp(wrapAngle(angle), -1.2, 1.2);
  actor.look += clamp(goal - actor.look, -3.2 * dt, 3.2 * dt);
}
const facing = (actor: Walker): Eye => ({ x: actor.x, z: actor.z, yaw: actor.yaw + actor.look });

/** Checks one pair of eyes against the Joker and, at half the rate, against Harley. */
function observe(run: Run, eye: Eye, sight: Sight) {
  const way = passage(run);
  const fog = run.smokeUntil > run.time ? run.smoke : null;
  if (fog && distance(eye, fog) < 3.2) return { joker: false, harley: false, rate: 0, reason: null };
  if (!fog || distance(run.player, fog) >= 3.8) {
    const seen = look(run.level, eye, sight, {
      ...run.player, head: headOf(run), speed: run.motion, crouched: run.stance > .5, light: run.light, lit: litAt(run, run.player),
    }, way);
    if (seen.seen) return { joker: true, harley: false, rate: seen.rate, reason: seen.reason };
  }
  if (run.rescued && !(fog && distance(run.harley, fog) < 3.8)) {
    const { harley } = run;
    const seen = look(run.level, eye, sight, { ...harley, head: harley, speed: harley.path.length ? 2 : 0, crouched: run.low, light: false, lit: litAt(run, harley) }, way);
    if (seen.seen) return { joker: false, harley: true, rate: Math.min(.5, seen.rate / 2), reason: "harley" as const };
  }
  return { joker: false, harley: false, rate: 0, reason: null };
}
/** Raises or calms one watcher's suspicion, and counts each time it passes one half. */
function suspect(run: Run, watch: Watch, seen: ReturnType<typeof observe>, calm: number, dt: number) {
  watch.visible = seen.joker;
  watch.alert = clamp(watch.alert + (seen.rate || -calm) * dt, 0, 1);
  if (watch.alert > .5 && !watch.spotted) { watch.spotted = true; run.spottings++; }
  if (watch.alert === 0) watch.spotted = false;
}
/** How strongly a guard hears the Joker's steps: 0 for nothing, 1 for right beside him. */
function hears(run: Run, guard: Point, hearing: number) {
  if (run.motion < .4) return 0;
  const gait = run.crouched ? "crouch" : run.sprint ? "sprint" : "walk";
  const carry = (NOISE[gait] + (gait === "sprint" ? echoOf(run.racket) : 0)) * hearing * Math.min(1, run.motion / (gait === "crouch" ? 1.5 : 2.85));
  const range = soundRange(run.level, run.player, guard, passage(run), carry);
  return range > carry ? 0 : 1 - range / carry;
}

const corners = new WeakMap<Level, Point[]>();
/** Places someone could be hiding: beside cover and in the corners of rooms. */
function hidingPlaces(level: Level) {
  let list = corners.get(level);
  if (!list) {
    list = [];
    for (const region of level.regions) if (!region.doorway && region.name !== "Cell 09") for (const tile of region.tiles) {
      const x = tile % level.width, z = (tile - x) / level.width;
      if (level.plan[z][x] === "o" || level.plan[z][x] === "v") continue;
      const wall = (dx: number, dz: number) => level.walls[tile + dx + dz * level.width] === 1;
      const beside = [-1, 1, -level.width, level.width].some(step => level.near[tile + step].some(solid => solid.h > .9 && solid.w > 1.9 && solid.d > 1.9));
      if (beside || (wall(1, 0) || wall(-1, 0)) && (wall(0, 1) || wall(0, -1))) list.push(at(x, z));
    }
    corners.set(level, list);
  }
  return list;
}
/** Two likely hiding places near where the Joker was last known to be, away from the exit and the cell. */
function nearbySpots(run: Run, from: Point) {
  const { level } = run, steps = flood(level, from, footpath(run), 7);
  const doors = [stopOf(run, "X"), stopOf(run, "G")];
  const near = hidingPlaces(level).filter(p => {
    const d = steps[tileOf(p.z) * level.width + tileOf(p.x)];
    return d >= 2 && doors.every(door => !door || distance(door, p) > 2.4 * CELL);
  });
  const picked: Point[] = [];
  while (picked.length < 2 && near.length) picked.push(near.splice(Math.floor(nextRandom(run.random) * near.length), 1)[0]);
  return picked;
}

function setMood(run: Run, mood: Mood) {
  if (run.mood === mood) return;
  run.mood = mood; run.moodSince = run.time;
  if (LINES[mood]) say(run, "Batman", LINES[mood]);
}
const beatOf = (guard: Guard, loops: Level["patrols"]) => { const loop = loops[guard.loop]; return at(...loop[guard.beat % loop.length]); };
/** A sudden sound: guards close enough to make it out go and see, and the rest only turn their heads. */
export function makeNoise(run: Run, from: Point, carry: number) {
  const heard = (guard: Point) => 1 - soundRange(run.level, from, guard, passage(run), carry) / carry;
  const loud = heard(run.bat);
  if (loud > 0 && !run.visible && run.mood !== "chase") {
    if (loud > .3) dispatch(run, from);
    else if (run.mood === "patrol" || run.mood === "return") { run.focus = { x: from.x, z: from.z }; setMood(run, "curious"); run.waitUntil = run.time + 1.4; }
  }
  for (const guard of run.staff) if (guard.state === "patrol" && heard(guard) > 0) { guard.state = "curious"; guard.focus = { x: from.x, z: from.z }; guard.until = run.time + 3; }
}
/** Sends Batman to a place. Louder news replaces quieter news. */
export function dispatch(run: Run, to: Point) {
  run.focus = { x: to.x, z: to.z };
  run.bat.replansAt = Math.min(run.bat.replansAt, run.time);
  run.waitUntil = 0;
  setMood(run, "investigate");
}
/** Where someone running will be in a moment. Batman cuts a runner off instead of trailing behind. */
function headingFor(run: Run): Point {
  const { x, z } = run.player, speed = Math.hypot(run.velocity.x, run.velocity.z) || 1;
  let spot = { x, z };
  for (let d = 1; d <= 8; d++) {
    const next = { x: x + run.velocity.x / speed * d, z: z + run.velocity.z / speed * d };
    if (!sightClear(run.level, run.player, next, footpath(run))) break;
    spot = next;
  }
  return spot;
}
export function lureBatman(run: Run, to: Point, seconds: number) {
  run.lure = to; run.untilLured = run.time + seconds; run.lureDuration = seconds;
  if (run.mood !== "chase" || !run.visible) dispatch(run, to);
}
function comeBack(run: Run) {
  // Someone who phones from inside is here for Harley, so he looks in on her cell before he goes back to work.
  const cell = run.traced && !run.guarded && !run.rescued && stopOf(run, "G");
  if (cell) { run.guarded = true; dispatch(run, cell); run.rushing = true; say(run, "Batman", "He’s here for Harley."); return; }
  // Rejoin the round at its nearest point, so he does not cross the building to where he left off.
  const loop = run.level.patrols[run.bat.loop];
  let best = Infinity;
  loop.forEach((tile, i) => { const d = distance(run.bat, at(...tile)); if (d < best) { best = d; run.bat.beat = i; } });
  run.focus = null; run.spots = []; run.rushing = false;
  setMood(run, "return");
}

export function stepBatman(run: Run, dt: number) {
  const { bat } = run, nature = natureOf(run);
  bat.speed = 0;
  if (run.untilLured > run.time && run.alert >= .5 && (run.visible || run.mood === "chase")) run.untilLured = run.time;
  const lured = run.untilLured > run.time && run.lure !== null;
  // A second false call is one too many: once he is done with it, he comes to see who is on the phone.
  if (run.calls > 1 && !run.traced && !lured) {
    run.traced = true;
    const phone = stopOf(run, "L");
    if (phone && run.mood !== "chase") { dispatch(run, phone); run.rushing = true; say(run, "Batman", "That call came from inside."); }
  }
  const seen = observe(run, facing(bat), lured ? { ...nature, range: nature.range * DISTRACTED.range, rate: nature.rate * DISTRACTED.rate } : nature);
  suspect(run, run, seen, run.mood === "chase" ? CALM_CHASE : CALM, dt);
  if (seen.reason) run.reason = seen.reason;
  const range = distance(run.player, bat);
  if (run.visible && (range < GRAB.touch || run.mood === "chase" && range < GRAB.chase)) { run.phase = "caught"; return; }

  const noticed = seen.joker ? run.player : seen.harley ? run.harley : null;
  if (noticed) {
    if (run.alert >= 1) setMood(run, "chase");
    if (run.mood === "chase" || run.alert >= .5) {
      run.focus = { x: noticed.x, z: noticed.z };
      if (run.mood !== "chase") { run.waitUntil = 0; run.spots = []; setMood(run, "investigate"); }
    } else if (run.alert > .12 && !lured && (run.mood === "patrol" || run.mood === "return")) {
      run.focus = { x: noticed.x, z: noticed.z };
      setMood(run, "curious"); run.waitUntil = run.time + 1.5;
    } else if (run.mood === "curious") { run.focus = { x: noticed.x, z: noticed.z }; run.waitUntil = run.time + 1.2; }
  } else if (run.mood !== "chase" && !lured) {
    const loud = hears(run, bat, nature.hearing);
    if (loud > 0) {
      run.heardUntil = run.time + 1;
      if (run.sprint) run.reason = "noise";
      if (loud > .3 && !run.crouched) { dispatch(run, run.sprint ? headingFor(run) : run.player); run.rushing = run.sprint; }
      else if (run.mood === "patrol" || run.mood === "return") { run.focus = { ...run.player }; setMood(run, "curious"); run.waitUntil = run.time + 1.4; }
    }
  }
  if (!noticed && run.alert === 0 && run.heardUntil < run.time) run.reason = null;

  const { mood, focus } = run;
  const toFocus = focus ? wrapAngle(heading(bat, focus) - bat.yaw) : 0;
  const sweep = Math.sin((run.time - run.moodSince) * 1.9);
  if (mood === "curious") {
    // The head goes first and the body follows.
    glance(bat, toFocus, dt); face(bat, bat.yaw + toFocus, 2.2, dt);
    if (run.time > run.waitUntil) setMood(run, "patrol");
    return;
  }
  if (mood === "patrol" || mood === "return") {
    glance(bat, sweep * .3, dt);
    if (run.time < run.waitUntil) return;
    const beat = beatOf(bat, run.level.patrols);
    if (distance(bat, beat) < .22) {
      setMood(run, "patrol");
      if (++bat.beat >= run.level.patrols[bat.loop].length) nextRound(run);
      // Now and then he stops to look around, never at the exit or the cell.
      const guardDoor = [stopOf(run, "X"), stopOf(run, "G")].some(door => door && distance(door, bat) < 3 * CELL);
      if (!guardDoor && nextRandom(run.random) < .22) run.waitUntil = run.time + 1.4;
      return;
    }
    if (!walk(run, bat, beat, nature.walk, dt) && lost(run, bat)) bat.beat++;
    return;
  }
  // Going somewhere for a reason: a noise, an alarm, the Joker himself, or a hiding place.
  const goal = mood === "search" ? run.spots[0] ?? null : lured ? run.lure : focus;
  const speed = mood === "chase" ? nature.chase : mood === "search" ? nature.walk * 1.25 : nature.hurry * (lured ? .92 : run.rushing ? 1.3 : 1);
  if (!goal) { comeBack(run); return; }
  const moved = distance(bat, goal) > .7 || noticed && mood === "chase" ? walk(run, bat, goal, speed, dt) : 0;
  if (moved > 0) { glance(bat, noticed ? wrapAngle(heading(bat, noticed) - bat.yaw) : 0, dt); run.waitUntil = 0; return; }
  // Arrived. Look around, then decide what is next.
  if (noticed) { glance(bat, heading(bat, noticed) - bat.yaw, dt); face(bat, heading(bat, noticed), 3, dt); return; }
  if (lured) { glance(bat, sweep * 1.1, dt); bat.yaw += .5 * dt; return; }
  if (!run.waitUntil) { run.waitUntil = run.time + (mood === "chase" ? .5 : mood === "search" ? 1.5 : 2.2); return; }
  glance(bat, sweep * 1.1, dt);
  if (run.time < run.waitUntil) return;
  run.waitUntil = 0;
  if (mood === "search") { run.spots.shift(); if (!run.spots.length) comeBack(run); return; }
  run.spots = nearbySpots(run, bat);
  if (run.spots.length) setMood(run, "search"); else comeBack(run);
}
function nextRound(run: Run) {
  // A finished round is never followed by the same one, unless the level has only one.
  const { bat } = run, others = run.level.patrols.length - 1;
  const nearest = (i: number) => Math.min(...run.level.patrols[i].map(tile => distance(at(...tile), run.player)));
  if (run.traced) {
    // Once he knows about the phone, he keeps to the part of the building the Joker is in.
    bat.loop = run.level.patrols.map((_, i) => i).sort((a, b) => nearest(a) - nearest(b))[0]; bat.beat = 0;
    return;
  }
  if (others) {
    const now = bat.loop, draw = () => (now + 1 + Math.floor(nextRandom(run.random) * others)) % (others + 1);
    const owed = run.passed.shift();
    bat.loop = owed ?? draw();
    // On later nights he has a hunch now and then: of two rounds, he takes the one that passes nearer the Joker.
    if (nextRandom(run.random) < (run.level.batman?.hunch ?? 0) && owed === undefined) {
      const other = draw();
      if (nearest(other) < nearest(bat.loop)) { run.passed.push(bat.loop); bat.loop = other; }
    }
  }
  bat.beat = 0;
}
/** Picks the round Batman starts on: never close to the Joker, and never in view. */
export function placeBatman(run: Run) {
  const { level, bat } = run;
  const steps = flood(level, run.player, { gate: true });
  const options = level.patrols.flatMap((loop, i) => loop.map(([x, z], beat) => ({ i, beat, away: steps[z * level.width + x], p: at(x, z) })))
    .filter(option => !sightClear(level, option.p, run.player, true));
  const far = Math.max(...options.map(option => option.away));
  const fair = options.filter(option => option.away >= Math.min(9, far));
  const pick = fair[Math.floor(nextRandom(run.random) * fair.length)];
  Object.assign(bat, pick.p, { loop: pick.i, beat: (pick.beat + 1) % level.patrols[pick.i].length, path: [], goal: null, replansAt: 0 });
  const next = beatOf(bat, level.patrols);
  bat.yaw = heading(bat, next);
}

function alarm(run: Run, from: string, heard = false) {
  run.alarmUntil = run.time + 5;
  if (run.mood !== "chase") { run.untilLured = Math.min(run.untilLured, run.time); dispatch(run, run.player); }
  const room = roomAt(run.level, run.player);
  // Said last, so Batman's own line does not cover the one that matters.
  say(run, from, from === "Camera" ? `Intruder · ${room}` : heard ? `Someone’s running in the ${room}!` : `He’s in the ${room}!`);
}
/** Ordinary staff with a torch. They cannot catch anyone; they call Batman. */
export function stepOrderly(run: Run, guard: Orderly, dt: number) {
  const nature = ORDERLY[run.contract], loops = run.level.orderlies ?? [];
  guard.speed = 0;
  const decoy = run.puffUntil > run.time && run.puff && distance(run.puff, guard) < NOISE.decoy * .5 ? run.puff : null;
  const seen = observe(run, facing(guard), decoy ? { ...nature, rate: nature.rate * DISTRACTED.rate } : nature);
  suspect(run, guard, seen, CALM, dt);
  const noticed = seen.joker ? run.player : seen.harley ? run.harley : null;
  if (guard.state === "alarm") {
    if (guard.focus) { const turn = wrapAngle(heading(guard, guard.focus) - guard.yaw); glance(guard, turn, dt); face(guard, guard.yaw + turn, 4, dt); }
    if (run.time > guard.until) { guard.state = "patrol"; guard.alert = Math.min(guard.alert, .4); guard.focus = null; }
    return;
  }
  if (noticed) {
    guard.focus = { x: noticed.x, z: noticed.z };
    if (guard.alert >= 1) { guard.state = "alarm"; guard.until = run.time + 6; alarm(run, "Orderly"); return; }
    if (guard.alert > .12) { guard.state = "curious"; guard.until = run.time + 1.6; }
  } else if (run.sprint && run.time > guard.radioAt && hears(run, guard, nature.hearing) > .45) {
    // Running past a member of staff gets reported, seen or not.
    guard.radioAt = run.time + 12; guard.focus = { ...run.player }; guard.state = "alarm"; guard.until = run.time + 2.5; alarm(run, "Orderly", true); return;
  } else if (decoy || hears(run, guard, nature.hearing) > .25) {
    guard.focus = decoy ?? { ...run.player }; guard.state = "curious"; guard.until = run.time + 3;
  }
  if (guard.state === "curious") {
    if (run.time > guard.until || !guard.focus) { guard.state = "patrol"; guard.focus = null; return; }
    const turn = wrapAngle(heading(guard, guard.focus) - guard.yaw);
    glance(guard, turn, dt);
    // Once something is worth a look he walks towards it; a first glance keeps him where he is.
    if ((guard.alert > .4 || !noticed) && distance(guard, guard.focus) > 1.8) walk(run, guard, guard.focus, nature.hurry, dt);
    else face(guard, guard.yaw + turn, 2.4, dt);
    return;
  }
  const beat = beatOf(guard, loops);
  if (distance(guard, beat) < .22) { guard.beat = (guard.beat + 1) % loops[guard.loop].length; return; }
  // The torch sweeps from side to side as he goes.
  glance(guard, Math.sin(run.time * 1.3 + guard.loop) * .5, dt);
  if (!walk(run, guard, beat, nature.walk, dt) && lost(run, guard)) guard.beat = (guard.beat + 1) % loops[guard.loop].length;
}
export function stepCamera(run: Run, camera: Camera, dt: number) {
  if (run.camerasOff) { camera.alert = 0; camera.visible = false; return; }
  camera.yaw = camera.base + Math.sin(run.time * 2 * Math.PI / camera.period) * camera.sweep;
  suspect(run, camera, observe(run, camera, CAMERA[run.contract]), CALM, dt);
  if (camera.alert >= 1 && run.time > camera.quietUntil) { camera.quietUntil = run.time + 7; alarm(run, "Camera"); }
}
/** Two guards never share a spot; each steps a little to his own right. */
export function keepApart(run: Run, a: Walker, b: Walker) {
  const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), gap = .74;
  if (d >= gap) return;
  const push = (gap - d) / 2, nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0;
  for (const [who, side] of [[a, 1], [b, -1]] as const) {
    who.x += (nx * push - nz * push) * side; who.z += (nz * push + nx * push) * side;
    settle(run.level, who, .34, passage(run));
  }
}
