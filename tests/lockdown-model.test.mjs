import assert from "node:assert/strict";
import test from "node:test";
import { blocked, CELL, chargesLeft, distance, equipNext, falseCall, gadget, gadgetReady, gateOpen, heading,
  interact, lineClear, makeRun, nextObjective, patrolSense, PLAN, restartRun, route, step, targetAt, TASKS } from "../src/envi9/game/lockdown/model.ts";

const idle = { forward: 0, strafe: 0, sprint: false };
const task = kind => TASKS.find(item => item.kind === kind);
const settle = (run, seconds) => {
  for (let i = 0; i < seconds * 60 && run.phase === "playing"; i++) step(run, idle, 1 / 60);
};
const useNear = (run, kind) => {
  run.player = { ...task(kind) };
  assert.equal(targetAt(run)?.kind, kind);
  interact(run);
};

test("Standard can be won with ordinary movement and the optional intercom", () => {
  const run = makeRun();
  function walkThrough(tiles) {
    for (const [x, z] of tiles) {
      const destination = { x: x * CELL, z: z * CELL };
      for (let frame = 0; frame < 900 && distance(run.player, destination) > .07; frame++) {
        assert.equal(run.phase, "playing");
        run.yaw = heading(run.player, destination);
        step(run, { ...idle, forward: Math.min(1, distance(run.player, destination) * 60 / 2.85) }, 1 / 60);
      }
      assert.ok(distance(run.player, destination) <= .07, `Reached tile ${x}, ${z}`);
    }
  }
  function use(kind) {
    run.yaw = heading(run.player, task(kind));
    assert.equal(targetAt(run)?.kind, kind);
    interact(run);
  }
  walkThrough([[7, 9], [11, 9], [11, 4], [11.5, 4]]);
  use("K");
  walkThrough([[9, 4]]);
  use("L");
  // The call no longer blinds Batman, so let him cross Holding first.
  settle(run, 4);
  walkThrough([[7, 4], [7, 3.64]]);
  use("G");
  walkThrough([[7, 13], [1, 13]]);
  settle(run, 1.3);
  use("X");
  assert.equal(run.phase, "won");
  assert.equal(run.charges, 3);
  assert.equal(run.fogCharges, 2);
});

test("the map contains one route to each objective, with the cell locked first", () => {
  assert.equal(new Set(PLAN.map(row => row.length)).size, 1);
  const run = makeRun();
  for (const kind of ["F", "K", "L", "G", "X", "c"]) assert.ok(route(run.player, task(kind), false).length);
  assert.deepEqual(route(run.player, run.harley, false), []);
  assert.ok(route(run.player, run.harley, true).length);
});

test("Standard opens the gate and frees Harley from the hallway with just the key", () => {
  const run = makeRun();
  assert.equal(nextObjective(run).kind, "K");
  useNear(run, "X"); assert.equal(run.phase, "playing");
  useNear(run, "G"); assert.equal(gateOpen(run), false);
  assert.match(run.message, /key is in Records/);
  useNear(run, "K"); assert.equal(run.key, true);
  assert.equal(nextObjective(run).kind, "G");
  assert.equal(gateOpen(run), false);
  run.player = { x: 7 * CELL, z: 4 * CELL };
  run.yaw = 0;
  assert.equal(lineClear(run.player, run.harley, false), false);
  assert.equal(targetAt(run)?.kind, "G");
  interact(run);
  assert.equal(gateOpen(run), true);
  assert.equal(run.rescued, true);
  assert.equal(run.tricked, false);
  assert.equal(lineClear(run.player, run.harley, gateOpen(run)), true);
  assert.equal(nextObjective(run).kind, "X");
  useNear(run, "X"); assert.equal(run.phase, "playing");
  run.harley.x = run.player.x - 1; run.harley.z = run.player.z;
  interact(run); assert.equal(run.phase, "won");
});

test("Blackout keeps the relay requirement and restarts without checkpoints", () => {
  const run = makeRun("blackout");
  useNear(run, "F");
  assert.equal(run.power, false);
  useNear(run, "K");
  assert.equal(nextObjective(run).kind, "F");
  useNear(run, "G");
  assert.equal(gateOpen(run), false);
  assert.match(run.message, /Restore gate power/);
  useNear(run, "F");
  assert.equal(nextObjective(run).kind, "G");
  useNear(run, "L");
  assert.equal(gateOpen(run), false);
  assert.equal(run.untilLured - run.time, 13);
  useNear(run, "G");
  assert.equal(gateOpen(run), true);
  run.phase = "caught";
  const retry = restartRun(run, false);
  assert.equal(retry.key, false);
  assert.equal(retry.assisted, false);
});

test("the intercom draws Batman west and a decoy cannot cancel the call", () => {
  const run = makeRun();
  useNear(run, "K");
  assert.ok(gadget(run));
  useNear(run, "L");
  const start = distance(run.bat, falseCall);
  settle(run, 2);
  assert.ok(distance(run.bat, falseCall) < start);
  assert.ok(gadget(run));
  assert.equal(run.lure, falseCall);
  assert.equal(run.untilLured, 18);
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
  run.key = true;
  useNear(run, "G");
  run.player = { x: 7 * CELL, z: 4.2 * CELL };
  run.yaw = heading(run.player, task("F"));
  for (let i = 0; i < 180 && run.phase === "playing"; i++) step(run, idle, 1 / 60);
  assert.ok(distance(run.harley, run.player) < 3);
});

test("fog is separately stocked, breaks sight, and expires without recharging", () => {
  const run = makeRun();
  run.bat = { ...run.bat, x: run.player.x, z: run.player.z - 3, yaw: Math.PI, replansAt: 20 };
  run.alert = .74;
  equipNext(run);
  assert.equal(run.kit, "fog");
  assert.equal(gadgetReady(run), false);
  settle(run, .3);
  assert.ok(gadget(run));
  assert.equal(chargesLeft(run), 1);
  assert.equal(run.charges, 3);
  settle(run, .5);
  assert.equal(run.visible, false);
  assert.ok(run.alert < .25);
  assert.ok(run.smokeUntil > run.time);
  run.bat.x = 11 * CELL;
  settle(run, 7);
  assert.ok(run.smokeUntil < run.time);
  assert.equal(chargesLeft(run), 1);
});

test("Story retry keeps only the key and restores a safe route through Records", () => {
  const run = makeRun();
  useNear(run, "K");
  useNear(run, "L");
  run.phase = "caught";
  const retry = restartRun(run, false);
  assert.equal(retry.key, true);
  assert.equal(retry.assisted, true);
  assert.equal(retry.tricked, false);
  assert.equal(retry.rescued, false);
  assert.equal(retry.used.has(task("K").id), true);
  assert.ok(distance(retry.player, retry.bat) > 15);
  assert.equal(nextObjective(retry).kind, "G");
  assert.equal(restartRun(run, true).key, false);
});

test("sprint speeds up existing joystick input and can be turned off again", () => {
  const run = makeRun();
  const tick = (sprint) => {
    // Speed now builds up and fades over about .12 s, so measure once it is steady.
    for (let i = 0; i < 12; i++) step(run, { forward: .68, strafe: 0, sprint }, 1 / 60);
    const start = { ...run.player };
    for (let i = 0; i < 15; i++) step(run, { forward: .68, strafe: 0, sprint }, 1 / 60);
    return distance(run.player, start);
  };
  const walking = tick(false);
  assert.ok(tick(true) > walking * 1.5);
  assert.ok(Math.abs(tick(false) - walking) < .001);
  assert.ok(run.bat.paces > 0);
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
