import assert from "node:assert/strict";
import test from "node:test";
import { cleanSettings, DEFAULTS } from "../src/envi9/game/lockdown/settings.ts";
import { createPadReader, stick } from "../src/envi9/game/lockdown/gamepad.ts";

test("stored settings are repaired instead of trusted", () => {
  assert.deepEqual(cleanSettings(null), DEFAULTS);
  assert.deepEqual(cleanSettings("junk"), DEFAULTS);
  const odd = cleanSettings({ mouse: 99, touch: NaN, fov: -4, invert: "yes", bob: false, quality: "ultra" });
  assert.deepEqual(odd, { ...DEFAULTS, mouse: 3, fov: 50, bob: false });
});

test("gamepad sticks have a dead zone and buttons fire once per press", () => {
  assert.deepEqual(stick(.1, .1), { x: 0, y: 0 });
  assert.equal(stick(1, 0).x, 1);
  const read = createPadReader();
  const pad = down => ({ axes: [0, -1, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === down, value: 0, touched: false })) });
  const first = read(pad(0));
  assert.equal(first.forward, 1);
  assert.deepEqual(first.pressed, ["use"]);
  assert.deepEqual(read(pad(0)).pressed, []);
  assert.deepEqual(read(pad(-1)).pressed, []);
  assert.deepEqual(read(pad(0)).pressed, ["use"]);
});
