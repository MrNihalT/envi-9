import assert from "node:assert/strict";
import test from "node:test";
import { CONTRACTS, distance, heading, interact, levelFor, lineClear, makeRun, nextObjective, NIGHTS, promptFor, restartRun, route, scoreOf, step, tasksOf } from "../src/envi9/game/lockdown/model.ts";
import { bestOf, earlierBest, readProgress, recordWin, writeProgress } from "../src/envi9/game/lockdown/progress.ts";
import { doorAt } from "../src/envi9/game/lockdown/doors.ts";
import { regionOf, visibleRegions } from "../src/envi9/game/lockdown/views.ts";
import { limitFor, shortestWalk } from "../src/envi9/game/lockdown/score.ts";
import { at, tileOf } from "../src/envi9/game/lockdown/space.ts";
import { footpath, passage } from "../src/envi9/game/lockdown/state.ts";

const STEP = 1 / 60, still = { forward: 0, strafe: 0, sprint: false };
const away = { x: -99, z: -99, replansAt: 1e9 };
const steps = (run, seconds, input = still) => { for (let i = 0; i < Math.round(seconds / STEP) && run.phase === "playing"; i++) step(run, input, STEP); };
function finish(run, kind) {
  const stop = run.level.stops.find(item => item.kind === kind);
  run.player = { x: stop.x, z: stop.z };
  if (kind === "X") Object.assign(run.harley, { x: stop.x, z: stop.z });
  interact(run);
}

test("Six nights, with their tasks and shortest walks as planned", () => {
  assert.deepEqual(NIGHTS.map(night => [night.night, night.title, night.tasks.join(" > "), night.keyAt]), [
    [1, "Old Ward", "K > G > X", "K"], [2, "Visiting Hours", "K > G > X", "R"], [3, "Evidence Night", "K > G > X", "K"],
    [4, "Lights Out", "K > F > G > X", "R"], [5, "Eyes Everywhere", "K > S > G > X", "K"], [6, "Last Laugh", "K > S > F > G > X", "K"],
  ]);
  assert.deepEqual([2, 3, 4, 5, 6].map(night => shortestWalk(levelFor(night), "story")), [62, 77, 101, 98, 126]);
  for (const { night } of NIGHTS.slice(1)) for (const [contract, factor] of [["story", 3], ["blackout", 2.25]]) {
    assert.equal(limitFor(levelFor(night), contract), Math.round(shortestWalk(levelFor(night), contract) * factor));
  }
  assert.equal(makeRun("story", 1).limit, 195);
  assert.equal(makeRun("blackout", 1).limit, 165);
});

test("Every night can be won in order, in both modes", () => {
  for (const { night } of NIGHTS) for (const contract of ["story", "blackout"]) {
    const run = makeRun(contract, night);
    assert.ok(contract === "story" || tasksOf(run).includes("F"), "Blackout always needs the relay");
    for (const kind of tasksOf(run)) {
      assert.equal(nextObjective(run).kind, kind, `Night ${night}, ${contract}`);
      assert.ok(nextObjective(run).room);
      finish(run, kind);
    }
    assert.equal(run.phase, "won", `Night ${night}, ${contract}`);
  }
  assert.ok(CONTRACTS.blackout.charges < CONTRACTS.story.charges && CONTRACTS.blackout.fog < CONTRACTS.story.fog);
});

test("The cell stays locked until tonight's earlier tasks are done", () => {
  const run = makeRun("story", 6);
  finish(run, "K"); finish(run, "G");
  assert.equal(run.rescued, false);
  assert.match(run.message, /Security Office/);
  finish(run, "S"); finish(run, "G");
  assert.equal(run.rescued, false);
  assert.match(run.message, /Maintenance/);
});

test("Standard keeps a checkpoint after every main task, and Blackout keeps none", () => {
  const run = makeRun("story", 6);
  const tasks = tasksOf(run).slice(0, -1);
  tasks.forEach((kind, i) => {
    finish(run, kind);
    const retry = restartRun({ ...run, phase: "caught" }, false);
    assert.equal(retry.assisted, true);
    assert.equal(nextObjective(retry).kind, tasksOf(run)[i + 1]);
    assert.ok(route(retry.player, retry.level.stops.find(stop => stop.kind === tasksOf(run)[i + 1]), footpath(retry), retry.level).length);
    if (kind === "G") { assert.ok(retry.rescued && distance(retry.harley, retry.player) < 9); }
  });
  const fresh = restartRun({ ...run, phase: "caught" }, true);
  assert.equal(fresh.assisted, false);
  assert.equal(fresh.key, false);
  const dark = makeRun("blackout", 6);
  finish(dark, "K");
  assert.equal(restartRun({ ...dark, phase: "caught" }, false).key, false);
});

test("On Night 6 the shutters change the way out but never close it", () => {
  const patterns = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const run = makeRun("story", 6, seed);
    for (const kind of ["K", "S", "F", "G"]) finish(run, kind);
    assert.ok(run.sealed.size >= 1 && run.sealed.size <= 3);
    patterns.add([...run.sealed].sort().join());
    const exit = run.level.stops.find(stop => stop.kind === "X");
    for (const who of [run.player, run.harley, run.bat, ...run.staff]) assert.ok(route(who, exit, footpath(run), run.level).length, `Seed ${seed}`);
    for (const region of run.level.regions) if (!region.doorway && region.name !== "Cell 09") {
      const tile = region.tiles.find(t => run.level.plan[Math.floor(t / 31)][t % 31] === ".");
      assert.ok(route(run.player, at(tile % 31, Math.floor(tile / 31)), footpath(run), run.level).length, `Seed ${seed}: ${region.name}`);
    }
  }
  assert.ok(patterns.size > 20, "It is not the same every time");
});

function beside(run, id, metres = 1.3) {
  const door = run.level.doors[id], across = door.axis === "x";
  run.player = across ? { x: door.x, z: door.z + metres } : { x: door.x + metres, z: door.z };
  run.yaw = heading(run.player, door);
  return across ? { x: door.x, z: door.z - metres } : { x: door.x - metres, z: door.z };
}
test("Closed doors block sight, muffle sound and stop a walk, and open again", () => {
  const run = makeRun("story", 2);
  Object.assign(run.bat, away);
  run.level.doors.forEach((door, id) => {
    const behind = beside(run, id);
    run.doors[id] = { open: true, swing: 1, quiet: false }; run.shut.delete(door.tile);
    assert.ok(lineClear(run.player, behind, passage(run), run.level), `Door ${id} open`);
    assert.equal(doorAt(run), id);
    assert.match(promptFor(run), /Close the door/);
    interact(run); steps(run, 1);
    assert.ok(run.shut.has(door.tile));
    assert.ok(!lineClear(run.player, behind, passage(run), run.level), `Door ${id} closed`);
    const past = { x: door.x * 2 - run.player.x, z: door.z * 2 - run.player.z };
    const rooms = visibleRegions(run.level, run.player, run.yaw, .5, run.shut);
    assert.ok(!rooms.has(regionOf(run.level, { x: door.x + (past.x - door.x) * 1.4, z: door.z + (past.z - door.z) * 1.4 })), "The room behind it is not drawn");
    assert.ok(rooms.has(run.level.regionAt[door.tile]), "The door itself is");
    interact(run); steps(run, 1);
    assert.ok(!run.shut.has(door.tile));
  });
});

test("A crouching player closes doors in silence, and walking into one pushes it open", () => {
  const run = makeRun("story", 2);
  const id = run.level.doors.findIndex(door => tileOf(door.x) === 10 && tileOf(door.z) === 7);
  const behind = beside(run, id);
  run.doors[id] = { open: true, swing: 1, quiet: false }; run.shut.clear();
  const listen = () => { Object.assign(run.bat, behind, { z: behind.z - 1.6, yaw: 0, look: 0, path: [], replansAt: 1e9 }); run.mood = "patrol"; run.waitUntil = 1e9; };
  listen();
  steps(run, .3, { ...still, crouch: true });
  interact(run);
  assert.equal(run.mood, "patrol", "Nobody heard it");
  steps(run, 1, { ...still, crouch: true });
  listen(); steps(run, .3);
  interact(run);
  assert.equal(run.mood, "investigate", "Standing up, the door is heard");
  Object.assign(run.bat, away);
  run.doors[id] = { open: false, swing: 0, quiet: false }; run.shut.add(run.level.doors[id].tile);
  beside(run, id);
  steps(run, 2, { ...still, forward: 1 });
  assert.ok(run.player.z < run.level.doors[id].z, "Through the door without a key press");
});

test("Guards and Harley open doors on their way", () => {
  const run = makeRun("story", 2);
  run.rescued = run.key = true;
  run.level.doors.forEach((door, i) => { run.doors[i] = { open: false, swing: 0, quiet: false }; run.shut.add(door.tile); });
  Object.assign(run.bat, away);
  run.player = at(10, 5); Object.assign(run.harley, at(10, 9));
  steps(run, 6);
  assert.ok(distance(run.harley, run.player) < 2.2, "Harley came through");
  const watch = makeRun("story", 2, 3);
  watch.level.doors.forEach((door, i) => { watch.doors[i] = { open: false, swing: 0, quiet: false }; watch.shut.add(door.tile); });
  watch.player = { ...watch.level.cell }; watch.limit = 1e9;
  const rooms = new Set();
  for (let i = 0; i < 60 * 240; i++) { step(watch, still, STEP); rooms.add(regionOf(watch.level, watch.bat)); }
  assert.ok([...rooms].filter(id => !watch.level.regions[id].doorway).length > 9);
});

test("Progress unlocks one night at a time and keeps only full runs as a best", () => {
  const shelf = { items: {}, getItem(key) { return this.items[key] ?? null; }, setItem(key, value) { this.items[key] = value; } };
  let progress = readProgress(6, shelf);
  assert.deepEqual(progress, { unlocked: 1, night: 1, best: {} });
  progress = recordWin(progress, 6, 1, "story", 1500, true);
  assert.equal(progress.unlocked, 2);
  assert.equal(bestOf(progress, 1, "story"), 0, "An assisted win is not a best");
  progress = recordWin(recordWin(progress, 6, 1, "story", 1800, false), 6, 1, "story", 1700, false);
  assert.equal(bestOf(progress, 1, "story"), 1800);
  assert.equal(recordWin(progress, 6, 6, "blackout", 10, false).unlocked, 6);
  writeProgress(progress, shelf);
  assert.deepEqual(readProgress(6, shelf), progress);
  for (const broken of ["{", "null", '{"unlocked":"x","night":99}', '{"unlocked":-4,"best":{"1-story":"high"}}']) {
    shelf.items["envi9-lockdown-progress"] = broken;
    assert.deepEqual(readProgress(6, shelf), { unlocked: 1, night: 1, best: {} });
  }
  shelf.items["envi9-lockdown-best-blackout"] = "2073";
  assert.equal(earlierBest("blackout", shelf), 2073);
});

test("The score adds up as published", () => {
  const example = { contract: "story", limit: 231, shortest: 77, elapsed: 140, spottings: 1, exposed: 3.9, cards: 2, gadgets: 3 };
  assert.deepEqual([limitFor(levelFor(3), "story"), shortestWalk(levelFor(3), "story")], [example.limit, example.shortest]);
  const { time, stealth, cards, gadgets, total } = scoreOf(example);
  assert.deepEqual([time, stealth, cards, gadgets, total], [591, 790, 400, 150, 1931]);
  assert.equal(scoreOf({ ...example, elapsed: 20 }).time, 1000);
  assert.equal(scoreOf({ ...example, elapsed: 400 }).time, 0);
  assert.equal(scoreOf({ ...example, spottings: 9 }).stealth, 0);
  assert.equal(scoreOf({ ...example, contract: "blackout" }).total, Math.round(1931 * 1.5));
});

test("Blackout pays more than Standard for the same rescue on every night", () => {
  for (const { night } of NIGHTS) {
    const level = levelFor(night), finish = (contract, gadgets) => {
      const shortest = shortestWalk(level, contract);
      return scoreOf({ contract, limit: limitFor(level, contract), shortest, elapsed: shortest * 1.4, spottings: 1, exposed: 2, cards: 3, gadgets }).total;
    };
    assert.ok(finish("blackout", 0) > finish("story", 5), `Night ${night}`);
  }
});

test("Being spotted counts again only after suspicion has died down completely", () => {
  const run = makeRun("story", 2);
  run.level.doors.forEach((door, i) => { run.doors[i] = { open: true, swing: 1, quiet: false }; });
  run.shut.clear();
  const watch = () => { run.player = at(15, 24); Object.assign(run.bat, at(15, 21.6), { yaw: Math.PI, look: 0, path: [], replansAt: 1e9 }); run.mood = "patrol"; run.waitUntil = 1e9; };
  const until = (value, input = still) => { for (let i = 0; i < 600 && !value(); i++) { watch(); step(run, input, STEP); } };
  until(() => run.alert > .55);
  assert.equal(run.spottings, 1);
  run.alert = .4; until(() => run.alert > .55);
  assert.equal(run.spottings, 1, "Still the same scare");
  run.alert = 0; run.spotted = false; until(() => run.alert > .55);
  assert.equal(run.spottings, 2);
  assert.ok(run.exposed > 1);
});
