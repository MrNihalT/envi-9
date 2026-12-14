import assert from "node:assert/strict";
import test from "node:test";
import { available, clearLine, interact, makeMission, makeRun, score, sees, smoke, stepRun, wall } from "../src/envi9/game/caperModel.ts";

const date = new Date("2026-12-14T10:00:00Z");
const tick = (run, seconds, input = { x: 0, z: 0 }) => {
  for (let frame = 0; frame < Math.ceil(seconds * 60); frame++) stepRun(run, input, 1 / 60);
};
function playing(mode = "theatre") {
  const run = makeRun(makeMission(mode, date));
  run.phase = "playing";
  return run;
}
test("every authored and mirrored map connects its objectives and has valid patrol segments", () => {
  const missions = [makeMission("theatre"), makeMission("arcade")];
  for (let day = 12; day < 16; day++) missions.push(makeMission("daily", new Date(Date.UTC(2026, 11, day))));
  for (const mission of missions) {
    const visited = new Set();
    const open = [mission.start];
    while (open.length) {
      const { x, z } = open.pop();
      const key = `${x},${z}`;
      if (visited.has(key) || wall(mission, x, z)) continue;
      visited.add(key);
      open.push({ x: x + 1, z }, { x: x - 1, z }, { x, z: z + 1 }, { x, z: z - 1 });
    }
    for (const target of mission.targets) assert.ok(visited.has(target.id), `${mission.key}: unreachable ${target.kind}`);
    for (const { route } of mission.patrols) {
      route.forEach((point, index) => {
        assert.equal(wall(mission, point.x, point.z), false);
        assert.ok(clearLine(mission, point, route[(index + 1) % route.length]), `${mission.key}: invalid patrol segment`);
      });
    }
  }
});
test("pass and prop unlock planting, and planting unlocks the finale", () => {
  const run = playing();
  run.guards = [];
  const target = kind => run.mission.targets.find(item => item.kind === kind);
  const use = (kind, seconds = .5) => {
    run.player = { ...target(kind) };
    interact(run);
    tick(run, seconds);
  };
  assert.equal(available(run, target("exit")), false);
  use("panel", 2);
  assert.equal(run.planted, false);
  use("pass");
  use("prop");
  use("card");
  assert.equal(run.cards, 1);
  use("card");
  assert.equal(run.cards, 1);
  use("panel", 1);
  assert.equal(run.planted, false);
  tick(run, 1);
  assert.equal(run.planted, true);
  use("exit", 2);
  assert.equal(run.phase, "won");
  assert.equal(score(run).cards, 180);
});
test("cover blocks sight, and smoke expires and consumes a limited charge", () => {
  const run = playing();
  const guard = run.guards[0];
  Object.assign(guard, { x: 5, z: 5, angle: Math.PI / 2, wait: 100 });
  run.player = { x: 7, z: 5 };
  assert.equal(sees(run, guard), false, "wall at x6");
  guard.z = 6;
  run.player.z = 6;
  assert.equal(sees(run, guard), true);
  smoke(run);
  assert.equal(sees(run, guard), false);
  const charges = run.charges;
  smoke(run);
  assert.equal(run.charges, charges);
  run.guards = [];
  tick(run, 3.3);
  assert.equal(run.smoke, null);
});
test("sustained sight catches Joker and pausing freezes mission time", () => {
  const run = playing();
  const camera = run.guards[1];
  camera.x = 6;
  camera.z = 5;
  camera.index = 0;
  run.guards = [camera];
  run.player = { x: 6, z: 5 };
  tick(run, 1.5);
  assert.equal(run.phase, "caught");
  const paused = playing();
  paused.phase = "paused";
  tick(paused, 2);
  assert.equal(paused.time, 0);
});
test("moving away cancels a started action and movement cannot cross walls", () => {
  const run = playing();
  run.guards = [];
  run.player = { x: 5, z: 5 };
  tick(run, .6, { x: 1, z: 0 });
  assert.ok(run.player.x < 5.3);
  run.player = { ...run.mission.targets.find(target => target.kind === "pass") };
  interact(run);
  assert.notEqual(run.action, null);
  tick(run, .1, { x: 1, z: 0 });
  assert.equal(run.action, null);
  assert.equal(run.pass, false);
});
