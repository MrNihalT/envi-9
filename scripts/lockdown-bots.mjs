/* global console, process */
/**
 * Plays Lockdown without a screen, to tune its difficulty. Three kinds of player (careless, average, careful) work
 * from what a person could know: guards they can see or hear, the HUD's warnings and the map. Three more try to win
 * cheaply. Every run is seeded, so the same command always prints the same table.
 *
 *   npm run bots:lockdown -- [--runs 200] [--nights 1,2,3] [--players average] [--contract story] [--first 1]
 */
import { availableParallelism } from "node:os";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chargesLeft, equipNext, gadget, gadgetReady, getScore, interact, makeRun, nextObjective, route, step, targetAt } from "../src/envi9/game/lockdown/model.ts";
import { flood, sightClear } from "../src/envi9/game/lockdown/nav.ts";
import { at, distance, heading, nextRandom, tileOf, wrapAngle } from "../src/envi9/game/lockdown/space.ts";
import { footpath, passage } from "../src/envi9/game/lockdown/state.ts";
import { CAMERA } from "../src/envi9/game/lockdown/guards.ts";
import { covered } from "../src/envi9/game/lockdown/senses.ts";

const STEP = 1 / 60;
/**
 * react: seconds from a warning to doing something about it. notice: chance each tenth of a second of spotting a
 * guard who is in view. keep: metres they like to stay away from a guard. detour: tiles they will walk for a card.
 */
export const PLAYERS = {
  careless: { react: .85, notice: .12, keep: 5, wait: 2, sprint: .75, crouch: 0, detour: 3, light: 1, panic: .75, gadgets: .5, avoid: false },
  average: { react: .5, notice: .3, keep: 8.5, wait: 5, sprint: .35, crouch: .35, detour: 7, light: .6, panic: .5, gadgets: .8, avoid: true },
  careful: { react: .3, notice: .6, keep: 11, wait: 9, sprint: .12, crouch: .7, detour: 14, light: .15, panic: .3, gadgets: .95, avoid: true },
};
export const CHEAP = ["still", "walker", "sprinter", "caller"];

export function play(kind, night, contract, seed, watch = () => {}) {
  const run = makeRun(contract, night, seed), dice = { seed: seed * 7919 + 13 }, chance = p => nextRandom(dice) < p;
  const cheap = CHEAP.includes(kind), who = PLAYERS[kind] ?? PLAYERS.careless, { level } = run;
  const guards = () => [run.bat, ...run.staff];
  const known = new Map();
  let path = [], goal = "", replan = 0, mode = "go", until = 0, warned = -1, refuge = null, hurry = false, tries = 0, waited = 0, calmAt = 0, thinkAt = 0, stuck = 0, last = { ...run.player }, card = null, input = { forward: 0, strafe: 0, sprint: false };
  const skipped = new Set();
  const way = () => passage(run);
  const tilesTo = (from, to) => flood(level, to, footpath(run))[tileOf(from.z) * level.width + tileOf(from.x)];

  function lookAround() {
    guards().forEach((guard, i) => {
      const d = distance(guard, run.player), clear = d < 24 && sightClear(level, run.player, guard, way());
      const ahead = Math.abs(wrapAngle(heading(run.player, guard) - run.yaw)) < 1;
      // Boots are heard nearby, in the open or through a wall.
      if (clear && ahead && chance(who.notice) || d < (i ? 4 : clear ? 10.5 : 6.4) && chance(who.notice)) known.set(i, { x: guard.x, z: guard.z, yaw: guard.yaw, at: run.time, clear });
      else if (known.has(i) && run.time - known.get(i).at > 5) known.delete(i);
    });
  }
  function nearest() {
    let best = null;
    for (const [i, guard] of known) { const d = distance(guard, run.player); if (!best || d < best.d) best = { ...guard, i, d }; }
    return best;
  }
  /** The closest place that the guard cannot see, reached without walking into him. */
  function shelter(guard, far = false) {
    const steps = flood(level, run.player, footpath(run), far ? 15 : 7);
    let best = null, least = Infinity;
    for (let tile = 0; tile < steps.length; tile++) {
      if (steps[tile] < 1) continue;
      const spot = at(tile % level.width, Math.floor(tile / level.width));
      if (level.walls[tile] || level.near[tile].some(solid => Math.abs(solid.x - spot.x) < solid.w / 2 + .35 && Math.abs(solid.z - spot.z) < solid.d / 2 + .35)) continue;
      const hidden = !sightClear(level, guard, spot, way()) || who.crouch > 0 && covered(level, guard, spot);
      const away = Math.abs(wrapAngle(heading(run.player, spot) - heading(run.player, guard)));
      const cost = steps[tile] + (hidden ? 0 : 12) - distance(guard, spot) * (far ? .75 : .28) + (away < .8 ? 6 : 0) + nextRandom(dice) * 1.5;
      if (cost < least) { least = cost; best = spot; }
    }
    return best;
  }
  function chooseGoal() {
    const main = level.stops.find(stop => stop.kind === nextObjective(run).kind);
    if (card && !run.used.has(card.id) && !skipped.has(card.id)) return card;
    card = null;
    if (!cheap && !run.rescued) for (const stop of level.stops) {
      if (stop.kind !== "c" || run.used.has(stop.id) || skipped.has(stop.id)) continue;
      const extra = tilesTo(run.player, stop) + tilesTo(stop, main) - tilesTo(run.player, main);
      if (extra <= who.detour) { card = stop; return stop; }
    }
    return main;
  }
  function plan(to) {
    const open = footpath(run), threat = who.avoid ? nearest() : null;
    let next = [];
    if (threat && threat.d > 3) {
      // Go round by another door when the guard is by the one ahead.
      const shut = new Set(open.shut);
      for (const region of level.regions) if (region.doorway) for (const tile of region.tiles) if (distance(at(tile % level.width, Math.floor(tile / level.width)), threat) < 5.5) shut.add(tile);
      next = route(run.player, to, { ...open, shut }, level);
      if (next.length && next.length > 0 && length(next) > length(route(run.player, to, open, level)) + 34) next = [];
    }
    path = next.length ? next : route(run.player, to, open, level);
  }
  const length = points => points.reduce((sum, p, i) => sum + distance(p, i ? points[i - 1] : run.player), 0);
  function useGadget(want, aim) {
    if (chargesLeft(run) < 1 || run.kit !== want) { if ((want === "fog" ? run.fogCharges : run.charges) < 1) return false; if (run.kit !== want) equipNext(run); return false; }
    if (!gadgetReady(run)) return false;
    if (aim !== undefined) run.yaw = aim;
    return gadget(run);
  }

  function think() {
    lookAround();
    const seen = run.visible || run.staff.some(g => g.visible) || run.cams.some(c => c.visible);
    const alert = Math.max(run.alert, ...run.staff.map(g => g.alert), ...run.cams.map(c => c.alert));
    if (seen && warned < 0) warned = run.time;
    if (!seen && alert < .05) warned = -1;
    if (cheap) return;
    const threat = nearest(), aware = warned >= 0 && run.time - warned > who.react;
    // Seen, or about to be: get out of sight.
    if (aware && (seen || run.mood === "chase") && mode !== "flee") {
      const from = run.visible || run.mood === "chase" ? run.bat : run.staff.find(g => g.visible) ?? run.bat;
      mode = "flee"; refuge = shelter(from); until = run.time + 3; path = refuge ? route(run.player, refuge, footpath(run), level) : [];
    }
    if (mode === "flee") {
      if ((run.visible && run.alert > who.panic || run.mood === "chase") && distance(run.bat, run.player) < 7.5 && chance(who.gadgets * .4)) useGadget("fog");
      if (!path.length || run.time > until) {
        if (run.visible || run.mood === "chase" && distance(run.bat, run.player) < 9) { refuge = shelter(run.bat); until = run.time + 2.5; path = refuge ? route(run.player, refuge, footpath(run), level) : []; }
        else { mode = "hide"; until = run.time + who.wait * (.5 + nextRandom(dice)); if (chance(who.gadgets * .35) && !seen) useGadget("pop", run.yaw + Math.PI * (.5 + nextRandom(dice))); }
      }
      return;
    }
    if (mode === "hide") {
      // Someone is looking for him here, so here is a bad place to be. Careless players find that out too late.
      if (who.avoid && !path.length && (run.mood === "search" || run.mood === "investigate" || run.mood === "chase") && run.time - run.moodSince < 14 && chance(who.notice)) {
        refuge = shelter(run.bat, true); path = refuge ? route(run.player, refuge, footpath(run), level) : []; until = Math.max(until, run.time + 1.5);
      }
      const pressing = run.limit - run.time < 45;
      if (threat && threat.clear && threat.d < 7 && !run.visible && run.time - threat.at < .3 && who.avoid) { mode = "back"; refuge = shelter(threat); path = refuge ? route(run.player, refuge, footpath(run), level) : []; until = run.time + who.wait * .7; return; }
      if (run.time > until && (alert < .1 || pressing) && (!who.avoid || pressing || run.mood === "patrol" || run.mood === "return" || run.time > until + 9) && (!threat || threat.d > who.keep * .6 || pressing || run.time > until + 9)) { mode = "go"; replan = 0; }
      return;
    }
    // A guard ahead: hang back while he passes.
    if (threat && threat.clear && threat.d < who.keep && mode === "go" && !(who.avoid ? tries > 5 : run.time < until + 6)) {
      const facing = Math.abs(wrapAngle(heading(threat, run.player) - threat.yaw));
      const onWay = path.some(p => distance(p, threat) < 5) || facing < 1.2 || threat.d < 4;
      if (onWay && chance(who.gadgets * .12) && threat.i === 0) useGadget("pop", run.yaw + (chance(.5) ? 1.4 : -1.4));
      if (onWay) { refuge = shelter(threat); path = refuge ? route(run.player, refuge, footpath(run), level) : []; mode = "back"; tries++; until = run.time + who.wait * (.6 + nextRandom(dice) * .7); return; }
    }
    if (tries && run.time > calmAt) { tries--; calmAt = run.time + 14; }
    if (mode === "back" && who.avoid && threat && threat.clear && threat.d < 5.5 && !path.length) { refuge = shelter(threat, true); path = refuge ? route(run.player, refuge, footpath(run), level) : []; until = Math.max(until, run.time + 1.5); }
    if (mode === "back" && !(who.avoid && threat && threat.d < 5 && run.time < until + 6) && (run.time > until || (!threat || threat.d > who.keep * 1.4) && run.time > until - who.wait * .5)) { mode = "go"; replan = 0; until = run.time; }
    if (mode === "go") {
      if (run.time >= replan) {
        const to = chooseGoal(); goal = to.kind + to.id;
        plan(to); replan = run.time + 1.6;
        hurry = chance(run.limit - run.time < 50 ? .9 : who.sprint);
      }
    }
  }
  function drive() {
    const threat = nearest(), near = threat && threat.d < who.keep;
    const target = targetAt(run);
    if (kind === "caller" && target?.kind === "L" && run.key) { interact(run); }
    if (target && target.kind === "c" && !cheap) interact(run);
    else if (target && target.kind === nextObjective(run).kind && (target.kind !== "X" || distance(run.player, run.harley) < 6)) { interact(run); replan = 0; path = []; }
    if (kind === "still") return { forward: 0, strafe: 0, sprint: false };
    if (cheap && run.time >= replan) {
      const call = kind === "caller" && run.key && !run.rescued && run.calls < 2 && level.stops.find(stop => stop.kind === "L");
      plan(call || level.stops.find(stop => stop.kind === nextObjective(run).kind)); replan = run.time + 1;
    }
    while (path.length && distance(run.player, path[0]) < .3) path.shift();
    if (!path.length) {
      const stop = card ?? level.stops.find(item => item.kind === nextObjective(run).kind);
      if (mode === "go" && stop && distance(run.player, stop) < 3) run.yaw = heading(run.player, stop);
      return { forward: 0, strafe: 0, sprint: false, crouch: mode === "hide" && who.crouch > 0, light: false };
    }
    const turn = wrapAngle(heading(run.player, path[0]) - run.yaw);
    run.yaw = wrapAngle(run.yaw + Math.max(-7 * STEP, Math.min(7 * STEP, turn)));
    let go = Math.abs(turn) < .9 ? 1 : .15;
    // Patient players let a camera swing away before they cross its light.
    if (who.avoid && mode === "go" && !run.camerasOff && waited < 6) {
      const inLight = (camera, p) => distance(camera, p) < CAMERA[contract].range && Math.abs(wrapAngle(heading(camera, p) - camera.yaw)) < CAMERA[contract].half + .12 && sightClear(level, camera, p, way());
      const ahead = { x: run.player.x - Math.sin(run.yaw) * 1.3, z: run.player.z - Math.cos(run.yaw) * 1.3 };
      if (run.cams.some(camera => inLight(camera, ahead) && !inLight(camera, run.player))) { go = 0; waited += STEP; }
    }
    waited = Math.max(0, waited - STEP * .3);
    const fleeing = mode === "flee";
    return {
      forward: go, strafe: 0, sprint: kind === "sprinter" || fleeing && (run.mood === "chase" || run.alert > .5) || !cheap && mode === "go" && hurry && !near,
      // Creeping is for a guard who has not seen him and is on the other side of a wall.
      crouch: !fleeing && !cheap && near && !threat.clear && threat.d < 5 && who.crouch > .5, light: who.light > .5 && mode === "go" && !near,
    };
  }
  while (run.phase === "playing") {
    if (run.time >= thinkAt) {
      think(); thinkAt = run.time + .1;
      // A person never stays stuck on a corner.
      stuck = path.length && input.forward > .5 && distance(last, run.player) < .02 ? stuck + 1 : 0; last = { ...run.player };
      if (stuck > 12) { replan = 0; path = []; stuck = 0; if (card) skipped.add(card.id); if (mode === "back") mode = "go"; }
    }
    input = drive();
    step(run, input, STEP); watch(run);
  }
  const { total, grade } = getScore(run);
  return { won: run.phase === "won", caught: run.phase === "caught", time: run.time, spotted: run.spottings, score: run.phase === "won" ? total : 0, grade, cards: run.cards, done: nextObjective(run).kind, goal };
}

const arg = (name, fallback) => { const i = process.argv.indexOf("--" + name); return i < 0 ? fallback : process.argv[i + 1]; };
function batch({ kind, night, contract, first, runs }) {
  const list = Array.from({ length: runs }, (_, i) => play(kind, night, contract, first + i)), wins = list.filter(run => run.won);
  const mean = (items, pick) => items.length ? items.reduce((sum, item) => sum + pick(item), 0) / items.length : 0;
  return {
    night, player: kind, mode: contract, runs, "win %": Math.round(wins.length / runs * 100), "caught %": Math.round(mean(list, run => Number(run.caught)) * 100),
    "time s": Math.round(mean(wins, run => run.time)), spotted: +mean(list, run => run.spotted).toFixed(1),
    "score if won": Math.round(mean(wins, run => run.score)), "score of all": Math.round(mean(list, run => run.score)),
  };
}
if (process.env.LOCKDOWN_BOTS_WORKER) process.on("message", job => process.send({ id: job.id, row: batch(job) }));
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const runs = Number(arg("runs", 200)), first = Number(arg("first", 1)), jobs = [];
  for (const contract of arg("contract", "story").split(",")) for (const night of arg("nights", "1,2,3,4,5,6").split(",").map(Number)) {
    for (const kind of arg("players", "careless,average,careful").split(",")) jobs.push({ id: jobs.length, kind, night, contract, first, runs });
  }
  const rows = [], queue = [...jobs].sort((a, b) => b.night - a.night);
  await Promise.all(Array.from({ length: Math.max(1, Math.min(jobs.length, availableParallelism() - 1)) }, () => new Promise(done => {
    const child = fork(fileURLToPath(import.meta.url), { env: { ...process.env, LOCKDOWN_BOTS_WORKER: "1" } });
    const next = () => { const job = queue.shift(); if (job) child.send(job); else { child.disconnect(); done(); } };
    child.on("message", ({ id, row }) => { rows[id] = row; next(); });
    next();
  })));
  console.table(rows);
}
