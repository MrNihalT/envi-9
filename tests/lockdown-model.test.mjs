import assert from "node:assert/strict";
import test from "node:test";
import { blocked, CELL, distance, gadget, gateOpen, heading, interact, lineClear, makeRun, nextObjective, patrolSense, PLAN, route, step, TASKS } from "../src/envi9/game/lockdown/model.ts";

const idle = { forward: 0, strafe: 0, sprint: false };
const task = kind => TASKS.find(item => item.kind === kind);
test("the map contains one route to each objective, with the cell locked first", () => {
  assert.equal(new Set(PLAN.map(row => row.length)).size, 1);
  const run = makeRun();
  for (const kind of ["F", "K", "X", "c"]) assert.ok(route(run.player, task(kind), false).length);
  assert.deepEqual(route(run.player, task("H"), false), []);
  assert.ok(route(run.player, task("H"), true).length);
});

test("a full clear starts with the keycard and requires Harley at the getaway", () => {
  const run = makeRun();
  assert.equal(nextObjective(run).kind, "K");
  run.player = { ...task("X") }; interact(run); assert.equal(run.phase, "playing");
  run.player = { ...task("F") }; interact(run); assert.equal(run.power, false);
  assert.match(run.message, /Find the keycard/);
  run.player = { ...task("K") }; interact(run); assert.equal(run.key, true);
  assert.equal(nextObjective(run).kind, "F");
  assert.equal(gateOpen(run), false);
  run.player = { ...task("F") }; interact(run); assert.equal(gateOpen(run), true);
  assert.equal(nextObjective(run).kind, "H");
  run.player = { ...task("H") }; interact(run); assert.equal(run.rescued, true);
  assert.equal(nextObjective(run).kind, "X");
  run.player = { ...task("X") }; interact(run); assert.equal(run.phase, "playing");
  run.harley.x = run.player.x - 1; run.harley.z = run.player.z;
  interact(run); assert.equal(run.phase, "won");
});

test("first person movement respects walls and the decoy never passes through a wall", () => {
  const run = makeRun();
  run.player = { x: CELL, z: CELL };
  run.yaw = 0;
  gadget(run);
  assert.ok(!blocked(run.puff.x, run.puff.z, false));
  assert.ok(lineClear(run.player, run.puff, false));
  assert.equal(run.charges, 2);
  gadget(run); assert.equal(run.charges, 2);
  for (let i = 0; i < 60; i++) step(run, { ...idle, forward: 1 }, 1 / 60);
  assert.ok(run.player.z > CELL / 2);
});
test("Batman can catch Joker, and paused simulation does not advance", () => {
  const run = makeRun();
  run.bat.x = run.player.x; run.bat.z = run.player.z;
  step(run, idle, 1 / 60); assert.equal(run.phase, "caught");
  run.phase = "paused";
  const when = run.time; step(run, idle, 1); assert.equal(run.time, when);
});

test("Harley follows through walkable rooms after rescue", () => {
  const run = makeRun();
  run.power = true; run.key = true;
  run.player = { ...task("H") }; interact(run);
  run.player = { x: 7 * CELL, z: 4 * CELL };
  run.yaw = heading(run.player, task("F"));
  for (let i = 0; i < 180 && run.phase === "playing"; i++) step(run, idle, 1 / 60);
  assert.ok(distance(run.harley, run.player) < 3);
});

test("sprint speeds up existing joystick input and can be turned off again", () => {
  const run = makeRun();
  const tick = (sprint) => {
    const start = { ...run.player };
    for (let i = 0; i < 15; i++) step(run, { forward: .68, strafe: 0, sprint }, 1 / 60);
    return distance(run.player, start);
  };
  const walking = tick(false);
  assert.ok(tick(true) > walking * 1.5);
  assert.ok(Math.abs(tick(false) - walking) < .001);
  assert.ok(run.batTravel > 0);
});

test("the nearby patrol cue arrives before detection and walls reduce its strength", () => {
  const run = makeRun();
  run.player = { x: 7 * CELL, z: 10 * CELL };
  Object.assign(run.bat, { x: 7 * CELL, z: 8 * CELL });
  const { range, ...openHall } = patrolSense(run);
  assert.ok(Math.abs(range - 2 * CELL) < .001);
  assert.deepEqual(openHall, { open: true, bearing: 0, direction: "ahead", strength: 2 });
  run.yaw = Math.PI / 2;
  assert.equal(patrolSense(run).direction, "right");
  assert.equal(run.visible, false);
  run.player.z = 8 * CELL;
  run.bat.x = 5 * CELL;
  const throughWall = patrolSense(run);
  assert.equal(throughWall.open, false);
  assert.equal(throughWall.direction, null);
  assert.equal(throughWall.strength, 1);
});
