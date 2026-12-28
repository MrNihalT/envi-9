import assert from "node:assert/strict";
import test from "node:test";
import { blocked, gadget, interact, lineClear, makeRun, NIGHTS, passage, patrolSense, step } from "../src/envi9/game/lockdown/model.ts";
import { at } from "../src/envi9/game/lockdown/space.ts";
import { play } from "../scripts/lockdown-bots.mjs";

/** The specification's acceptance checks, on every night and in both modes. */
const STEP = 1 / 60;
const modes = ["story", "blackout"];
const everyRun = (seed, check) => { for (const { night } of NIGHTS) for (const mode of modes) check(makeRun(mode, night, seed), `Night ${night}, ${mode}`); };
const stopOf = (run, kind) => run.level.stops.find(stop => stop.kind === kind);

test("Batman's warning appears before he can see the player", () => {
  let looks = 0;
  for (const { night } of NIGHTS) for (const mode of modes) for (let seed = 1; seed <= 6; seed++) {
    let last = -9, seen = false, warned = 0;
    play("average", night, mode, seed, run => {
      if (run.visible && !seen && run.time - last > 3) { looks++; assert.ok(warned > 0, `Night ${night}, ${mode}, seed ${seed}, ${run.time.toFixed(1)} s`); }
      if (run.visible) last = run.time;
      seen = run.visible; warned = patrolSense(run).strength;
    });
  }
  assert.ok(looks > 60, `Only ${looks} looks were checked`);
});

test("A decoy never lands inside or behind a wall, a desk or cover", () => {
  for (const night of [1, 3]) {
    const { level } = makeRun("story", night);
    for (let z = 0; z < level.height; z++) for (let x = 0; x < level.width; x++) {
      const p = at(x, z);
      const run = makeRun("story", night), way = passage(run);
      if (blocked(p.x, p.z, way, level)) continue;
      for (let turn = 0; turn < 12; turn++) {
        Object.assign(run, { charges: 1, gadgetTime: -9, time: 5, equippedAt: 0, yaw: turn * Math.PI / 6 });
        run.player = { ...p };
        assert.ok(gadget(run));
        assert.ok(!blocked(run.puff.x, run.puff.z, way, level) && lineClear(p, run.puff, way, level), `Night ${night}, tile ${x}, ${z}, turn ${turn}`);
      }
    }
  }
});

test("Without the key the gate, relay, console and intercom refuse, and the exit waits for Harley", () => {
  everyRun(3, (run, name) => {
    for (const kind of ["G", "F", "S", "L", "X"]) {
      const stop = stopOf(run, kind);
      if (!stop) continue;
      run.player = { x: stop.x, z: stop.z };
      interact(run);
      assert.deepEqual([run.rescued, run.power, run.camerasOff, run.calls, run.phase], [false, false, false, 0, "playing"], `${name}: ${kind}`);
    }
    run.key = run.rescued = true;
    run.player = { ...stopOf(run, "X") };
    interact(run); assert.equal(run.phase, "playing", `${name}: Harley is still far away`);
    run.harley = { ...run.harley, x: run.player.x + 1, z: run.player.z };
    interact(run); assert.equal(run.phase, "won", name);
  });
});

test("Fog hides the player, runs out, and is never refilled", () => {
  everyRun(4, (run, name) => {
    run.staff = []; run.cams = []; run.kit = "fog"; run.time = 5;
    const { fogCharges } = run, hold = () => { Object.assign(run.bat, { x: run.player.x, z: run.player.z - 4, yaw: Math.PI, look: 0, replansAt: 1e9 }); run.alert = 0; };
    const input = { forward: 0, strafe: 0, sprint: false, light: true };
    hold(); step(run, input, STEP); assert.ok(run.visible, `${name}: in plain sight`);
    assert.ok(gadget(run)); hold(); step(run, input, STEP); assert.ok(!run.visible, `${name}: in fog`);
    while (run.time < run.smokeUntil + .1) { hold(); step(run, input, STEP); }
    hold(); step(run, input, STEP); assert.ok(run.visible, `${name}: the fog is gone`);
    assert.equal(run.fogCharges, fogCharges - 1);
  });
});
