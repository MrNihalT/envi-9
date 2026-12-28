import assert from "node:assert/strict";
import test from "node:test";
import { command, distance, heading, interact, levelFor, lineClear, makeRun, NIGHTS, restartRun, step } from "../src/envi9/game/lockdown/model.ts";
import { fits } from "../src/envi9/game/lockdown/nav.ts";
import { at, CELL, nextRandom, tileOf } from "../src/envi9/game/lockdown/space.ts";
import { passage } from "../src/envi9/game/lockdown/state.ts";

const STEP = 1 / 60;
const still = { forward: 0, strafe: 0, sprint: false };
const nights = NIGHTS.map(({ night }) => night);
const away = { x: -99, z: -99, replansAt: 1e9 };
const steps = (run, seconds, each = () => {}, input = still) => { for (let i = 0; i < Math.round(seconds / STEP) && run.phase === "playing"; i++) { step(run, input, STEP); each(run); } };
const stopOf = (run, kind) => run.level.stops.find(stop => stop.kind === kind);
const regionAt = (level, p) => level.regions[level.regionAt[tileOf(p.z) * level.width + tileOf(p.x)]];

test("Batman never starts near the Joker or in view, on any night, seed or checkpoint", () => {
  for (const night of nights) for (let seed = 1; seed <= 60; seed++) {
    const run = makeRun("story", night, seed);
    assert.ok(!lineClear(run.bat, run.player, true, run.level), `Night ${night}, seed ${seed}`);
    assert.ok(distance(run.bat, run.player) > 6 * CELL * .7);
    run.checkpoint = { player: { ...stopOf(run, "K") }, yaw: 0, used: [stopOf(run, "K").id], key: true, power: false, camerasOff: false, cards: 0 };
    run.phase = "caught";
    const retry = restartRun(run, false);
    assert.ok(!lineClear(retry.bat, retry.player, true, retry.level), `Night ${night}, seed ${seed}: checkpoint`);
    assert.ok(distance(retry.bat, retry.player) > 8);
  }
});

test("Left alone, Batman visits every room, and never camps at the exit or the cell", () => {
  for (const night of nights) {
    const rooms = new Set();
    let total = 0, exit = 0, cell = 0, standing = 0, longest = 0;
    for (const seed of [1, 2, 3]) {
      const run = makeRun("story", night, seed);
      run.player = { ...run.level.cell }; run.limit = 1e9;
      let last = { ...run.bat };
      steps(run, 480, () => {
        rooms.add(regionAt(run.level, run.bat).name); total++;
        const close = distance(run.bat, stopOf(run, "X")) < 8, gate = distance(run.bat, stopOf(run, "G")) < 8;
        if (close) exit++;
        if (gate) cell++;
        standing = (close || gate) && distance(run.bat, last) < 1e-6 ? standing + 1 : 0;
        longest = Math.max(longest, standing); last = { ...run.bat };
      });
    }
    const missing = levelFor(night).regions.filter(region => !region.doorway && region.name !== "Cell 09" && !rooms.has(region.name)).map(region => region.name);
    assert.deepEqual(missing, [], `Night ${night}`);
    assert.ok(exit / total < .12, `Night ${night}: ${(exit / total * 100).toFixed(1)}% by the exit`);
    assert.ok(cell / total < .25, `Night ${night}: ${(cell / total * 100).toFixed(1)}% by the cell`);
    assert.ok(longest * STEP < 1, "He does not stand still there");
  }
});

test("Nobody who walks ever clips a wall, a desk or cover", () => {
  for (const night of [1, 3, 6]) {
    const run = makeRun("story", night, 5), random = { seed: 4 };
    run.limit = 1e9; run.rescued = run.key = true;
    const rooms = run.level.regions.filter(region => !region.doorway && region.name !== "Cell 09");
    for (let visit = 0; visit < 25; visit++) {
      // The Joker turns up all over the building, so the guards chase, search and walk their rounds.
      const region = rooms[Math.floor(nextRandom(random) * rooms.length)];
      const tile = region.tiles[Math.floor(nextRandom(random) * region.tiles.length)];
      const p = at(tile % run.level.width, Math.floor(tile / run.level.width));
      if (!fits(run.level, p, .32, false) || distance(p, run.bat) < 3) continue;
      run.player = p;
      steps(run, 5, () => {
        run.phase = "playing";
        for (const [who, body] of [["Batman", run.bat], ["Harley", run.harley], ...run.staff.map(guard => ["Orderly", guard])]) {
          assert.ok(fits(run.level, body, .26, passage(run)), `Night ${night}: ${who} at ${(body.x / CELL).toFixed(2)}, ${(body.z / CELL).toFixed(2)}`);
        }
      });
    }
  }
});

/** The Joker in plain sight, down a long hall. */
function spotted(metres = 6) {
  const run = makeRun("story", 2);
  run.player = at(5, 18);
  Object.assign(run.bat, { x: 5 * CELL + metres, z: 18 * CELL, path: [], replansAt: 0 });
  run.bat.yaw = heading(run.bat, run.player);
  // He is standing, looking down the hall.
  run.waitUntil = 3;
  return run;
}
test("There is a warning first, and full suspicion takes at least a second", () => {
  for (const metres of [2, 4, 6, 8]) for (const contract of ["story", "blackout"]) {
    const run = spotted(metres);
    run.contract = contract;
    let warned = 0, full = 0;
    const input = { forward: 0, strafe: 1, sprint: true, light: true };
    for (let i = 0; i < 600 && !full; i++) {
      Object.assign(run.bat, { x: 5 * CELL + metres, z: 18 * CELL, yaw: Math.PI / 2, look: 0 });
      run.player = at(5, 18);
      step(run, input, STEP);
      if (!warned && run.visible) warned = run.time;
      if (run.alert >= 1) full = run.time;
    }
    assert.ok(warned && full - warned >= 1 - STEP * 2, `${metres} m, ${contract}: ${(full - warned).toFixed(2)} s`);
  }
});

test("Curious, investigate, chase, search and return follow one another, each with a line", () => {
  const run = spotted(7), moods = [], lines = new Set();
  let calm = 0;
  steps(run, 70, () => {
    if (moods.at(-1) !== run.mood) moods.push(run.mood);
    if (run.cue.who === "Batman") lines.add(run.cue.text);
    // Once the chase is on, the Joker slips out of the building's reach.
    if (run.mood === "chase") { run.player = { ...run.level.cell }; }
    if (run.mood === "patrol" && moods.length > 3 && !calm) calm = run.time;
  });
  assert.deepEqual(moods.slice(0, 7), ["patrol", "curious", "investigate", "chase", "search", "return", "patrol"].slice(moods[0] === "patrol" ? 0 : 1, 7));
  assert.equal(lines.size, 5);
  assert.ok(calm > 6, "He looks around before he gives up");
});

test("After losing the Joker he checks the last known place and two hiding places", () => {
  const run = spotted(5), visited = [];
  let known = null, planned = 0;
  steps(run, 40, () => {
    if (run.mood === "chase" && !known) { known = { ...run.player }; run.player = { ...run.level.cell }; }
    if (known && run.mood === "chase" && distance(run.bat, known) < 1) visited[0] = true;
    if (run.mood === "search") { planned = Math.max(planned, run.spots.length); for (const spot of run.spots) if (distance(run.bat, spot) < .8) visited[3 - run.spots.length] = true; }
  });
  assert.equal(planned, 2);
  assert.deepEqual(visited, [true, true, true]);
});

test("Batman catches by reaching the Joker, not by looking at him", () => {
  const run = spotted(8);
  run.bat.replansAt = 1e9;
  steps(run, 3);
  assert.equal(run.mood, "chase");
  assert.equal(run.phase, "playing");
  run.bat.replansAt = 0;
  steps(run, 4);
  assert.equal(run.phase, "caught");
});

test("An orderly cannot catch anyone, but calls Batman", () => {
  const run = makeRun("story", 3);
  Object.assign(run.bat, { ...at(3, 5), path: [] });
  const [guard] = run.staff;
  run.player = at(20, 18); Object.assign(guard, { ...at(21, 18), x: 20 * CELL + 2, yaw: Math.PI / 2, path: [], replansAt: 1e9 });
  steps(run, 5, () => { run.player = at(20, 18); });
  assert.equal(run.phase, "playing");
  assert.ok(run.alarmUntil > run.time);
  assert.equal(run.mood, "investigate");
  assert.match(run.cue.text, /South Gallery/);
  const before = distance(run.bat, run.player);
  steps(run, 3);
  assert.ok(distance(run.bat, run.player) < before - 4, "Batman is on his way");
  assert.equal(makeRun("story", 2).staff.length, 0);
});

test("Cameras sweep, raise the alarm, and go dark at the console", () => {
  const run = makeRun("story", 5);
  Object.assign(run.bat, away);
  const [camera] = run.cams, yaws = new Set();
  run.staff.forEach(guard => Object.assign(guard, away));
  run.player = { x: camera.x, z: camera.z + 2.6 };
  steps(run, 9, () => { yaws.add(camera.yaw.toFixed(1)); }, { ...still, light: true });
  assert.ok(yaws.size > 8);
  assert.ok(run.spottings > 0 && run.alarmUntil > 0);
  const off = makeRun("story", 5);
  off.key = true;
  off.player = { ...stopOf(off, "S") };
  Object.assign(off.bat, away);
  interact(off);
  assert.equal(off.camerasOff, true);
  off.player = { x: camera.x, z: camera.z + 2.6 };
  steps(off, 9);
  assert.equal(off.spottings, 0);
});

test("Harley waits, follows, crouches with the Joker, and is never caught", () => {
  const run = makeRun("story", 2);
  Object.assign(run.bat, away);
  run.key = run.rescued = true;
  run.player = at(10, 9); Object.assign(run.harley, at(9, 9));
  assert.ok(command(run));
  const spot = { ...run.harley };
  run.player = at(14, 9);
  steps(run, 2);
  assert.ok(distance(run.harley, spot) < .7, "She waits");
  assert.ok(command(run));
  steps(run, 4, () => {}, { ...still, crouch: true });
  assert.ok(run.low);
  steps(run, 4);
  assert.ok(distance(run.harley, run.player) < 1.9, "She follows");
  Object.assign(run.bat, { ...run.harley, x: run.harley.x + .3, yaw: Math.PI / 2, replansAt: 1e9 });
  run.player = { ...run.level.start };
  run.waiting = true;
  steps(run, 3);
  assert.equal(run.phase, "playing");
  assert.ok(run.alert > 0, "But she can be noticed");
});

test("Harley is noticed at half the rate at most, and stands clear of doorways", () => {
  const run = spotted(5);
  run.rescued = true; run.waiting = true;
  Object.assign(run.harley, run.player); run.player = { ...run.level.start };
  run.bat.replansAt = 1e9;
  let full = 0;
  for (let i = 0; i < 900 && !full; i++) { step(run, still, STEP); if (run.alert >= 1) full = run.time; }
  assert.ok(full >= 2, `${full}`);
  for (const night of [1, 2]) {
    const level = levelFor(night);
    for (const region of level.regions.filter(region => region.doorway)) {
      const tile = region.tiles[0], x = tile % level.width, z = Math.floor(tile / level.width);
      if (level.plan[z][x] !== ".") continue;
      const wait = makeRun("story", level);
      Object.assign(wait.bat, away);
      wait.rescued = wait.waiting = true;
      Object.assign(wait.harley, at(x, z)); wait.player = { ...level.start };
      steps(wait, 3);
      assert.ok(!regionAt(level, wait.harley).doorway, `Night ${night}: doorway ${x}, ${z}`);
    }
  }
});
