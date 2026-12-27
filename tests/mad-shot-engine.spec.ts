import { expect, test } from "@playwright/test";
import type {} from "./mad-shot.spec";
import { LOOP, SNIPER } from "../src/envi9/game/config";
import { createLoop, STEP } from "../src/envi9/game/loop";
import { seeded } from "../src/envi9/game/state";

test.describe.configure({ timeout: 90_000 });

test("The loop takes 60 steps a second at any frame rate, at most 6 a frame, and a quarter of that in slow motion", () => {
  let steps = 0,
    skipped = 0,
    slow = false;
  const loop = createLoop({
    step: () => void steps++,
    cost: () => (slow ? STEP / SNIPER.timeScale : STEP),
    skipped: (ms) => void (skipped += ms),
    draw: () => {},
    idle: () => false,
  });
  const run = (fps: number, seconds: number) => {
    steps = skipped = 0;
    loop.resync();
    for (let i = 0; i < fps * seconds; i++) {
      const alpha = loop.advance(1000 / fps);
      expect(alpha).toBeGreaterThanOrEqual(0);
      expect(alpha).toBeLessThan(1);
    }
    return steps;
  };
  for (const fps of [20, 30, 60, 75, 144]) expect(Math.abs(run(fps, 10) - 600)).toBeLessThanOrEqual(1);
  slow = true;
  expect(Math.abs(run(144, 10) - 150)).toBeLessThanOrEqual(1);
  slow = false;
  // Half a second at once: six steps, and the rest is dropped and reported instead of being caught up later.
  steps = 0;
  loop.resync();
  loop.advance(500);
  expect(steps).toBe(LOOP.maxSteps);
  // Up to one step's worth stays banked for the next frame.
  expect(Math.abs(500 - LOOP.maxSteps * STEP - skipped)).toBeLessThanOrEqual(STEP + 1e-6);
});

test("A seed always gives the same numbers", () => {
  const draw = (seed: number) => Array.from({ length: 5 }, seeded(seed));
  expect(draw(7)).toEqual(draw(7));
  expect(draw(7)).not.toEqual(draw(8));
  for (const n of Array.from({ length: 1000 }, seeded(3))) expect(n >= 0 && n < 1).toBe(true);
});

test("The same seed and the same input log give the same score, wave and lives at 30, 60 and 144 fps", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    const seed = 20260112;
    g.startRound(seed);
    // A busy, imperfect player: every gun, cover, peeking, dashes, slow motion, and some wild shots.
    const guns = ["pistol", "burst", "shotgun", "sniper", "grenade"] as const;
    for (let i = 0; i < 1500; i++) {
      const now = g.debug();
      if (now.phase !== "playing") break;
      const target = now.targets[i % Math.max(1, now.targets.length)];
      if (i % 23 === 0) g.setWeapon(guns[(i / 23) % guns.length]);
      if (now.warning && i % 3) g.cover(true);
      else if (i % 7 === 0) g.cover(false);
      if (i % 31 === 0) g.move(i % 2 ? 1 : -1, i % 3 === 0);
      if (i % 11 === 0) g.arrowDown(1);
      if (i % 11 === 4) g.arrowUp(1, false);
      if (i % 5 === 0) g.reload();
      if (target) {
        const wild = i % 6 === 0 ? 0.08 : 0;
        g.aimAt(target.zones.head.x + wild, target.zones.head.y + 0.02);
        if (now.weapon === "sniper") {
          if (now.scope) g.releaseTrigger();
          else g.pressTrigger();
        } else g.fire();
      } else if (i % 9 === 0) g.fire();
      g.debugAdvance(120);
    }
    const end = g.debug();
    const live = { steps: end.steps, score: end.score, wave: end.level, lives: end.lives, shots: end.shots, hits: end.hits, x: end.x };
    const log = g.debugLog();
    const replays = [30, 60, 144].map((fps) => {
      const r = g.debugReplay({ seed, log, fps, steps: live.steps })!;
      return { steps: r.steps, score: r.score, wave: r.wave, lives: r.lives, shots: r.shots, hits: r.hits, x: r.x };
    });
    return { live, replays };
  });
  // The run has to be worth comparing.
  expect(result.live.wave).toBeGreaterThan(3);
  expect(result.live.shots).toBeGreaterThan(100);
  for (const replay of result.replays) expect({ ...replay, steps: 0 }).toEqual({ ...result.live, steps: 0 });
});
