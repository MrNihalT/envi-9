import assert from "node:assert/strict";
import test from "node:test";
import { interact, makeRun, NIGHTS, step } from "../src/envi9/game/lockdown/model.ts";
import { echoOf } from "../src/envi9/game/lockdown/senses.ts";
import { play } from "../scripts/lockdown-bots.mjs";

const STEP = 1 / 60;
const still = { forward: 0, strafe: 0, sprint: false };
const stopOf = (run, kind) => run.level.stops.find(stop => stop.kind === kind);
const sample = (kind, night, runs) => Array.from({ length: runs }, (_, i) => play(kind, night, "story", i + 1));
const mean = list => list.reduce((sum, n) => sum + n, 0) / list.length;

test("A short dash is no louder than before, and a long run carries further and further", () => {
  assert.equal(echoOf(1.5), 0);
  assert.ok(echoOf(3) > 0 && echoOf(5) > echoOf(3));
  assert.equal(echoOf(60), echoOf(600));
});

test("A second call from the intercom brings Batman to the phone, and then to Harley's cell", () => {
  const run = makeRun("story", 2, 1), phone = stopOf(run, "L"), cell = stopOf(run, "G");
  run.player = { ...phone }; run.limit = 1e9; run.key = true;
  interact(run); assert.equal(run.calls, 1);
  run.untilLured = 0;
  step(run, still, STEP); assert.equal(run.traced, false, "One call is safe");
  run.untilLured = 0; run.time += 60;
  interact(run); assert.equal(run.calls, 2);
  run.player = { ...run.level.start }; run.untilLured = 0; run.mood = "patrol";
  step(run, still, STEP);
  assert.ok(run.traced);
  assert.deepEqual(run.focus, { x: phone.x, z: phone.z });
  let visited = false;
  for (let i = 0; i < 90 / STEP && run.phase === "playing"; i++) {
    run.player = { ...run.level.start }; run.alert = 0;
    step(run, still, STEP);
    if (Math.hypot(run.bat.x - cell.x, run.bat.z - cell.z) < 4) visited = true;
  }
  assert.ok(visited, "He looks in on the cell");
});

test("Standing still, always running, or phoning again and again does not pay from Night 2 on", () => {
  for (const { night } of NIGHTS.slice(1)) for (const kind of ["still", "sprinter", "caller"]) {
    const runs = sample(kind, night, 24), won = runs.filter(run => run.won).length / runs.length;
    assert.ok(won <= .55, `Night ${night}: ${kind} won ${Math.round(won * 100)}%`);
    assert.ok(mean(runs.map(run => run.score)) < 1200, `Night ${night}: ${kind}`);
  }
});

test("The same seed plays the same run", () => {
  assert.deepEqual(play("average", 3, "story", 9), play("average", 3, "story", 9));
});
