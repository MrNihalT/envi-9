import assert from "node:assert/strict";
import test from "node:test";
import { makeChase, stepChase, move, jump, decoy, LANES } from "../src/envi9/game/chaseModel.ts";

const tick = (s, seconds) => { for (let i = 0; i < Math.ceil(seconds * 60); i++) stepChase(s, 1 / 60); };
const playing = seed => ({ ...makeChase(seed), phase: "playing" });
test("every generated run has a clear route and can be completed", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = playing(seed);
    for (let frame = 0; frame < 3602 && s.phase === "playing"; frame++) {
      for (const row of s.rows) {
        assert.ok(LANES.some(lane => !row.lanes.includes(lane)));
        assert.ok(!row.lanes.includes(row.card));
      }
      const next = s.rows.find(row => !row.resolved);
      if (next) move(s, Math.sign(next.card - s.lane));
      stepChase(s, 1 / 60);
      assert.ok(s.rows.length <= 5, "bounded active obstacles");
    }
    assert.equal(s.phase, "won"); assert.equal(s.hits, 0); assert.ok(s.cards > 25);
  }
});
test("Batman catches a stationary player and terminal state freezes", () => {
  const s = playing(12); tick(s, 61); assert.equal(s.phase, "caught");
  const frozen = JSON.stringify(s); tick(s, 5); assert.equal(JSON.stringify(s), frozen);
});
test("pause freezes all clocks, obstacles and recharge", () => {
  const s = playing(4); tick(s, 5); decoy(s); s.phase = "paused";
  const frozen = JSON.stringify(s); tick(s, 20); assert.equal(JSON.stringify(s), frozen);
});
test("decoy restores breathing room but cannot be spammed", () => {
  const s = playing(5); s.gap = 20;
  assert.equal(decoy(s), true); assert.equal(s.gap, 37);
  assert.equal(decoy(s), false); assert.equal(s.gap, 37);
  s.rows = []; s.spawn = 100; tick(s, 12.1); assert.equal(decoy(s), true);
});
test("jump clears low obstacles; tall signs require a lane change", () => {
  for (const kind of ["vent", "gap", "sign"]) {
    const s = playing(1); s.spawn = 100;
    s.rows = [{ id: 1, z: .4, lanes: [0], kind, card: 1, resolved: false }];
    jump(s); tick(s, .5); assert.equal(s.hits, kind === "sign" ? 1 : 0);
  }
});
test("movement clamps at roof edges and jump cannot be extended mid-air", () => {
  const s = playing(2); move(s, -1); move(s, -1); assert.equal(s.lane, -1);
  move(s, 1); move(s, 1); move(s, 1); assert.equal(s.lane, 1);
  jump(s); tick(s, .3); const remaining = s.jump; jump(s); assert.equal(s.jump, remaining);
});
test("resolved cards score once and successful escape awards the bonus once", () => {
  const s = playing(3); s.spawn = 100;
  s.rows = [{ id: 1, z: .01, lanes: [1], kind: "vent", card: 0, resolved: false }];
  tick(s, .5); assert.equal(s.cards, 1); tick(s, .5); assert.equal(s.cards, 1);
  s.time = 59.99; tick(s, .1); assert.equal(s.phase, "won"); assert.equal(s.score, 1200);
  tick(s, 3); assert.equal(s.score, 1200);
});
