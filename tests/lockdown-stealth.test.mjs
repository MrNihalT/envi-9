import assert from "node:assert/strict";
import test from "node:test";
import { CELL, cornerSide, distance, gadget, heading, interact, levelFor, makeRun, route, step } from "../src/envi9/game/lockdown/model.ts";
import { PLAYER_RADIUS, RAMP, SPEED } from "../src/envi9/game/lockdown/movement.ts";
import { fits, settle } from "../src/envi9/game/lockdown/nav.ts";
import { covered, look, NOISE, soundRange } from "../src/envi9/game/lockdown/senses.ts";
import { at, nextRandom } from "../src/envi9/game/lockdown/space.ts";

const STEP = 1 / 60;
const still = { forward: 0, strafe: 0, sprint: false };
const go = { ...still, forward: 1 };
const run2 = () => { const run = makeRun("story", 2); Object.assign(run.bat, { x: -99, z: -99, replansAt: 1e9 }); return run; };
const steps = (run, input, seconds) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(run, input, STEP); };

test("Speed builds up and fades over about a tenth of a second, to the same walk and sprint speeds", () => {
  const run = makeRun();
  run.player = at(10, 13); run.yaw = Math.PI / 2;
  step(run, go, STEP);
  assert.ok(run.motion > 0 && run.motion < SPEED.walk * .5, "No instant start");
  steps(run, go, RAMP);
  assert.ok(Math.abs(run.motion - 2.85) < .01);
  step(run, still, STEP);
  assert.ok(run.motion > 1, "No instant stop");
  steps(run, still, RAMP);
  assert.equal(run.motion, 0);
  steps(run, { ...go, sprint: true }, .3);
  assert.ok(Math.abs(run.motion - 4.55) < .01);
  steps(run, { ...go, sprint: true, crouch: true }, .3);
  assert.ok(Math.abs(run.motion - 1.5) < .01, "Crouching wins over sprinting");
});

test("Desks, stands and cover are solid for the player", () => {
  for (const night of [1, 2]) {
    const level = levelFor(night), random = { seed: night };
    for (const solid of level.solids) for (let turn = 0; turn < 8; turn++) {
      const run = makeRun("story", level);
      const angle = turn * Math.PI / 4;
      const p = { x: solid.x + Math.sin(angle) * 1.9, z: solid.z + Math.cos(angle) * 1.9 };
      if (!fits(level, p, PLAYER_RADIUS, false)) continue;
      run.player = p; run.yaw = heading(p, solid) + (nextRandom(random) - .5) * .4;
      Object.assign(run.bat, { x: -99, z: -99, replansAt: 1e9 });
      for (let i = 0; i < 90; i++) {
        step(run, { ...go, sprint: true }, STEP);
        const inside = Math.abs(run.player.x - solid.x) < solid.w / 2 && Math.abs(run.player.z - solid.z) < solid.d / 2;
        assert.ok(!inside, `Night ${night}: walked into the block at ${solid.x.toFixed(1)}, ${solid.z.toFixed(1)}`);
      }
    }
  }
});

test("The player slides past corners and never snags or gets stuck", () => {
  const random = { seed: 5 };
  for (const night of [1, 2]) {
    const run = makeRun("story", night);
    Object.assign(run.bat, { x: -99, z: -99, replansAt: 1e9 });
    let stuck = 0;
    for (let i = 0; i < 24_000; i++) {
      if (i % 45 === 0) run.yaw = nextRandom(random) * 7;
      run.time = 1;
      step(run, { forward: 1, strafe: nextRandom(random) - .5, sprint: true, crouch: false }, STEP);
      assert.ok(fits(run.level, run.player, PLAYER_RADIUS - .02, { gate: false, vents: true }));
      stuck = i % 45 === 44 && run.motion < .01 ? stuck + 1 : i % 45 === 44 ? 0 : stuck;
      assert.ok(stuck < 12);
    }
  }
  // Brushing a doorway off centre does not stop you.
  const run = run2();
  run.player = { x: 14 * CELL + .1, z: 21 * CELL }; run.yaw = 0;
  const target = { x: 15 * CELL, z: 18 * CELL };
  for (let i = 0; i < 300 && distance(run.player, target) > .5; i++) { run.yaw = heading(run.player, target); step(run, go, STEP); }
  assert.ok(distance(run.player, target) <= .5);
});

test("Camera, hands and footsteps can follow one count of paces, tied to distance", () => {
  const run = makeRun();
  run.player = at(8, 13); run.yaw = -Math.PI / 2;
  const start = { ...run.player };
  steps(run, go, 1.5);
  assert.ok(Math.abs(run.paces - distance(start, run.player) / 1.18) < .01);
  const before = run.paces;
  run.player = { x: 13 * CELL + .9, z: 13 * CELL };
  steps(run, go, 1);
  assert.ok(run.paces - before < .3, "Walking against a wall takes no steps");
});

test("Leaning shows only the head, and stops at a wall", () => {
  const run = run2();
  run.player = { x: 15 * CELL + .9, z: 20 * CELL }; run.yaw = 0;
  steps(run, { ...still, lean: 1 }, .5);
  assert.ok(run.lean < .3, "The door frame is in the way");
  steps(run, { ...still, lean: -1 }, .5);
  assert.ok(Math.abs(run.lean + .55) < .01);
  // Beside a doorway's edge, the game offers a lean towards the opening.
  run.player = { x: 15 * CELL + 1.65, z: 21 * CELL };
  assert.equal(cornerSide(run), -1);
  run.player = { x: 15 * CELL, z: 21 * CELL };
  assert.equal(cornerSide(run), 0);
});

const level = levelFor(2), way = { gate: false };
const eye = (x, z, yaw = 0) => ({ ...at(x, z), yaw });
const eyes = { range: 9.2, half: .66, rate: .66 };
const target = (p, extra = {}) => ({ x: p.x, z: p.z, head: p, speed: 0, crouched: false, light: false, lit: 1, ...extra });
const rate = (p, extra, from = eye(15, 25)) => look(level, from, eyes, target(p, extra), way).rate;

test("Batman notices faster up close, dead ahead, upright, moving or with the flashlight on, and slower in the dark", () => {
  const far = { x: 15 * CELL, z: 22.5 * CELL }, near = { x: 15 * CELL, z: 23.6 * CELL };
  const base = rate(far);
  assert.ok(base > 0);
  assert.ok(rate(near) > base);
  assert.ok(rate({ x: far.x + 3, z: far.z }) < base);
  assert.ok(rate(far, { crouched: true }) < base);
  assert.ok(rate(far, { speed: 2.85 }) > base);
  assert.ok(rate(far, { speed: 4.55 }) > rate(far, { speed: 2.85 }));
  assert.ok(rate(far, { light: true }) > base);
  assert.ok(rate(far, { lit: .3 }) < base);
  assert.equal(look(level, eye(15, 25), eyes, target(near, { speed: 2.85 }), way).reason, "close");
  assert.equal(look(level, eye(15, 25), eyes, target(far, { light: true }), way).reason, "light");
  // However bad it gets, there is always a second to react, except at arm's length.
  assert.ok(rate(near, { speed: 4.55, light: true }) <= 1);
  assert.ok(rate({ x: 15 * CELL, z: 25 * CELL - 1 }) > 1);
});

test("Low cover hides a crouching player and not a standing one", () => {
  // The Rotunda's cover at 15, 13.
  const cover = level.solids.find(solid => Math.abs(solid.x - 15 * CELL) < .1 && Math.abs(solid.z - 13 * CELL) < .1);
  assert.ok(cover);
  const guard = eye(15, 11, Math.PI), hider = { x: 15 * CELL, z: cover.z + 1.4 };
  assert.ok(covered(level, guard, hider));
  assert.equal(rate(hider, { crouched: true }, guard), 0);
  assert.ok(rate(hider, {}, guard) > 0);
  const beside = { x: 15 * CELL, z: cover.z - 1.5 };
  assert.ok(rate(beside, { crouched: true }, guard) > 0, "The wrong side of the cover hides nothing");
});

test("Sound goes round corners and through doorways, not straight through walls", () => {
  // Side by side, with a wall between: Laundry and Rotunda.
  const a = at(11, 12), b = at(13, 12);
  assert.ok(soundRange(level, a, b, way, 30) > distance(a, b) * 1.5);
  assert.equal(soundRange(level, at(3, 9), at(6, 9), way, 30), 3 * CELL);
  const door = level.doors.find(item => item.axis === "z" || item.axis === "x");
  assert.ok(soundRange(level, at(20, 6), at(20, 9), { gate: false, shut: new Set([7 * 31 + 20]) }, 40) > soundRange(level, at(20, 6), at(20, 9), way, 40) + 3, "A closed door muffles");
  assert.ok(door);
  assert.ok(NOISE.crouch < NOISE.walk && NOISE.walk * 2 < NOISE.sprint);
});

test("Only noise gives a hidden player away: sprinting behind a corner brings Batman, crouching does not", () => {
  const heard = input => {
    const run = makeRun("story", 2);
    run.player = at(15, 11.4); run.yaw = 0;
    Object.assign(run.bat, { x: 16 * CELL, z: 9 * CELL, yaw: -Math.PI / 2, path: [], replansAt: 1e9 });
    run.yaw = Math.PI;
    steps(run, input, .5);
    return run.investigate;
  };
  assert.ok(heard({ ...go, sprint: true }));
  assert.equal(heard({ ...go, crouch: true }), null);
});

test("A decoy pulls Batman away but does not blind him", () => {
  const run = makeRun("story", 1);
  run.player = at(7, 13); run.yaw = 0;
  Object.assign(run.bat, { x: 7 * CELL, z: 10.6 * CELL, yaw: Math.PI, path: [], replansAt: 0 });
  assert.ok(gadget(run));
  assert.ok(run.untilLured > run.time);
  let noticed = 0;
  for (let i = 0; i < 360 && run.phase === "playing"; i++) { step(run, still, STEP); if (run.alert > .5) { noticed = run.time; break; } }
  assert.ok(noticed > .5 && noticed < 5, `Noticed after ${noticed.toFixed(1)} s in plain sight`);
  step(run, still, STEP);
  assert.ok(run.untilLured <= run.time, "He gives up on the noise once he has seen you");
});

test("The intercom works twice, and the second call is shorter", () => {
  const run = makeRun();
  run.key = true;
  run.player = { ...run.level.stops.find(stop => stop.kind === "L") };
  const call = () => { run.untilLured = 0; interact(run); return run.untilLured - run.time; };
  assert.equal(call(), 18);
  assert.ok(call() < 12);
  assert.ok(call() <= 0);
  assert.match(run.message, /third/);
});

test("Harley makes way for the Joker in every doorway", () => {
  for (const night of [1, 2]) {
    const level = levelFor(night);
    for (const region of level.regions.filter(region => region.doorway)) {
      const tile = region.tiles[0], x = tile % level.width, z = Math.floor(tile / level.width);
      if (level.plan[z][x] !== ".") continue;
      const across = level.plan[z][x - 1] === "#";
      const from = across ? at(x, z + 1) : at(x + 1, z), to = across ? at(x, z - 1) : at(x - 1, z);
      settle(level, from, .4, true); settle(level, to, .4, true);
      const run = makeRun("story", level);
      Object.assign(run.bat, { x: -99, z: -99, replansAt: 1e9 });
      run.rescued = run.key = true;
      run.player = from; Object.assign(run.harley, at(x, z));
      for (let i = 0; i < 240 && distance(run.player, to) > .45; i++) { run.yaw = heading(run.player, route(run.player, to, true, level)[0] ?? to); step(run, go, STEP); }
      assert.ok(distance(run.player, to) <= .45, `Night ${night}: through the doorway at ${x}, ${z}`);
    }
  }
});
