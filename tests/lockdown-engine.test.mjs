import assert from "node:assert/strict";
import test from "node:test";
import { createClock, STEP } from "../src/envi9/game/lockdown/clock.ts";
import { distance, equipNext, gadget, interact, makeRun, nextObjective, NIGHTS, step } from "../src/envi9/game/lockdown/model.ts";
import { compile } from "../src/envi9/game/lockdown/level.ts";
import { nextRandom } from "../src/envi9/game/lockdown/space.ts";

/** A made-up recording: what the player does on each step of the simulation. */
function record(seed, steps) {
  const random = { seed }, list = [];
  let forward = 1, strafe = 0, sprint = false, turn = 0, yaw = 0;
  for (let i = 0; i < steps; i++) {
    if (i % 40 === 0) { forward = nextRandom(random) * 1.4 - .3; strafe = nextRandom(random) - .5; sprint = nextRandom(random) > .6; turn = (nextRandom(random) - .5) * .06; }
    yaw += turn;
    list.push({ yaw, input: { forward, strafe, sprint }, act: i % 97 === 5 ? "gadget" : i % 71 === 3 ? "swap" : i % 50 === 9 ? "use" : "" });
  }
  return list;
}
function replay(night, seed, fps, recording) {
  const run = makeRun("story", night, seed), clock = createClock();
  let i = 0;
  while (i < recording.length && run.phase === "playing") {
    clock.advance(run, 1 / fps, () => {
      const { yaw, input, act } = recording[Math.min(i++, recording.length - 1)];
      run.yaw = yaw;
      if (act === "gadget") gadget(run); else if (act === "swap") equipNext(run); else if (act === "use") interact(run);
      return input;
    });
  }
  return run;
}
/** Everything the rules know, except the level tables they all share. */
const facts = ({ level, ...run }) => { assert.ok(level); return JSON.stringify({ ...run, used: [...run.used], shut: [...run.shut], sealed: [...run.sealed] }); };

test("One level, seed and recording give the same result at 30, 60 and 144 frames a second", () => {
  for (const { night } of NIGHTS) for (const seed of [3, 77]) {
    const recording = record(seed, 1800);
    const [a, b, c] = [30, 60, 144].map(fps => {
      const run = replay(night, seed, fps, recording);
      return { steps: Math.round(run.time / STEP), run };
    });
    // A frame can end a step or two past the last recorded one; bring all three to the same step first.
    const last = Math.max(a.steps, b.steps, c.steps);
    for (const item of [a, b, c]) while (item.steps < last && item.run.phase === "playing") { step(item.run, recording.at(-1).input, STEP); item.steps++; }
    assert.equal(facts(a.run), facts(b.run), `Night ${night}, seed ${seed}: 30 and 60`);
    assert.equal(facts(b.run), facts(c.run), `Night ${night}, seed ${seed}: 60 and 144`);
  }
});

test("A different seed sends Batman somewhere else", () => {
  const ends = new Set([1, 2, 3, 4, 5, 6].map(seed => {
    const run = makeRun("story", 2, seed);
    run.player = { ...run.harley };
    for (let i = 0; i < 1200; i++) step(run, { forward: 0, strafe: 0, sprint: false }, STEP);
    return `${run.bat.x.toFixed(1)},${run.bat.z.toFixed(1)}`;
  }));
  assert.ok(ends.size > 2);
});

test("Motion is drawn evenly between steps on a 144 Hz screen", () => {
  const run = makeRun(), clock = createClock();
  run.yaw = 0;
  const forward = { forward: 1, strafe: 0, sprint: false };
  for (let i = 0; i < 60; i++) clock.advance(run, 1 / 144, () => forward);
  let last = { ...clock.view(run).player };
  const moves = [];
  for (let i = 0; i < 72; i++) {
    clock.advance(run, 1 / 144, () => forward);
    const now = { ...clock.view(run).player };
    moves.push(distance(now, last)); last = now;
  }
  assert.ok(Math.max(...moves) - Math.min(...moves) < 1e-6, "Every frame moves the same distance");
  assert.ok(Math.min(...moves) > 0);
  // A restart jumps straight to the new place.
  run.player = { x: 5, z: 5 };
  clock.reset();
  assert.deepEqual({ ...clock.view(run).player }, { x: 5, z: 5 });
});

test("A level is only data: a new one plays without any engine change", () => {
  const map = {
    plan: ["#########", "#@..#.H.#", "#...##G##", "#...#...#", "#K......#", "#...#..X#", "#########"],
    rooms: [
      { name: "Lobby", rect: [1, 1, 3, 5], style: "entrance", wing: "south" },
      { name: "Cell 09", rect: [5, 1, 7, 1], style: "holding", wing: "north" },
      { name: "Yard", rect: [5, 3, 7, 5], style: "garage", wing: "south" },
    ],
    props: [], doors: [], call: [1, 5], keyRooms: { K: "Lobby" },
  };
  const level = compile({ night: 99, title: "Test", idea: "", map, tasks: ["K", "G", "X"], keyAt: "K", cards: [], patrols: [[[7, 3], [5, 5]]], limits: { story: 60, blackout: 50 } });
  const run = makeRun("story", level);
  assert.equal(nextObjective(run).room, "Lobby");
  for (const kind of ["K", "G", "X"]) {
    Object.assign(run.bat, { x: -99, z: -99 }); run.alert = 0;
    const stop = level.stops.find(item => item.kind === kind);
    run.player = { x: stop.x, z: stop.z };
    Object.assign(run.harley, run.rescued ? { x: stop.x, z: stop.z } : {});
    interact(run);
  }
  assert.equal(run.phase, "won");
});
