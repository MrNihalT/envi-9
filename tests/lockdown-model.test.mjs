import assert from "node:assert/strict";
import test from "node:test";
import { blocked, CELL, distance, gadget, gateOpen, heading, interact, lineClear, makeRun, nextObjective, PLAN, route, step, stepPractice, TASKS } from "../src/envi9/game/lockdown/model.ts";

const idle = { forward: 0, strafe: 0, sprint: false };
const task = kind => TASKS.find(item => item.kind === kind);
test("the map contains one route to each objective, with the cell locked first", () => {
  assert.equal(new Set(PLAN.map(row => row.length)).size, 1);
  const run = makeRun();
  for (const kind of ["F", "K", "X", "c"]) assert.ok(route(run.player, task(kind), false).length);
  assert.deepEqual(route(run.player, task("H"), false), []);
  assert.ok(route(run.player, task("H"), true).length);
});

test("a full clear requires the relay, card, rescue and Harley at the getaway", () => {
  const run = makeRun();
  run.player = { ...task("X") }; interact(run); assert.equal(run.phase, "playing");
  run.player = { ...task("F") }; interact(run); assert.equal(run.power, true);
  assert.equal(gateOpen(run), false);
  run.player = { ...task("K") }; interact(run); assert.equal(gateOpen(run), true);
  run.player = { ...task("H") }; interact(run); assert.equal(run.rescued, true);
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

test("practice moves Joker without advancing Batman's patrol or mission objectives", () => {
  const run = makeRun();
  const start = { ...run.player };
  const bat = { ...run.bat };
  for (let i = 0; i < 60; i++) stepPractice(run, { ...idle, forward: 1 }, 1 / 60);
  assert.ok(distance(run.player, start) > 1);
  assert.deepEqual(run.bat, bat);
  assert.equal(run.alert, 0);
  assert.equal(nextObjective(run).kind, "F");
  assert.equal(nextObjective({ ...run, power: true }).kind, "K");
  assert.equal(nextObjective({ ...run, power: true, key: true }).kind, "H");
  assert.equal(nextObjective({ ...run, power: true, key: true, rescued: true }).kind, "X");
});
