import { expect, test } from "@playwright/test";
import type {} from "./mad-shot.spec";
import { createResolutionGovernor, RESOLUTION } from "../src/envi9/game/quality";

test.describe.configure({ timeout: 90_000 });
// Draw calls do not depend on pixels, so draw few of them.
test.use({ deviceScaleFactor: 0.5 });

/** Runs `seconds` of frames of `ms` each and lists every change of pixel ratio. */
function run(govern: ReturnType<typeof createResolutionGovernor>, from: number, seconds: number, frame: (ratio: number) => number, start: number) {
  const changes: number[] = [];
  let ratio = start;
  let time = from;
  while (time < from + seconds * 1000) {
    const ms = frame(ratio);
    time += ms;
    const next = govern(time, ms);
    if (next) changes.push((ratio = next));
  }
  return { changes, ratio, time };
}

test("Resolution drops on slow frames, comes back when they are quick, and settles at a device's limit", () => {
  const govern = createResolutionGovernor(2, 1, 2);
  const slow = run(govern, 0, 40, () => 30, 2);
  expect(slow.ratio).toBe(1);
  const back = run(govern, slow.time, 120, () => 8, slow.ratio);
  expect(back.ratio).toBe(2);
  // Between the two limits nothing moves.
  expect(run(govern, back.time, 60, () => (RESOLUTION.slow + RESOLUTION.quick) / 2, 2).changes).toEqual([]);
  // A device that is fast at 1.4 and slow at 1.6 tries less and less often instead of flickering.
  const edge = createResolutionGovernor(2, 1, 2);
  const first = run(edge, 0, 60, (ratio) => (ratio > 1.5 ? 28 : 15), 2);
  const later = run(edge, first.time, 300, (ratio) => (ratio > 1.5 ? 28 : 15), first.ratio);
  expect(later.changes.length).toBeLessThanOrEqual(10);
});

for (const [tier, budget] of [["high", 350], ["medium", 250], ["low", 180]] as const)
  test(`The busiest street stays within ${budget} draw calls on ${tier}, and play compiles no new shader`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/mad-shot?jgq=" + tier);
    await page.getByRole("button", { name: "Start game" }).waitFor({ timeout: 60_000 });
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Start game" }).click();
    const result = await page.evaluate(() => {
      const g = window.__jokerGame;
      g.setMuted(true);
      const programs = [g.debugFrame()!.programs];
      let calls = 0;
      const look = () => {
        const frame = g.debugFrame()!;
        calls = Math.max(calls, frame.calls);
        programs.push(frame.programs);
      };
      // Every street (rain falls on the fourth) and every enemy kind, with every gun fired at something.
      for (const wave of [1, 2, 3, 4, 5, 6]) {
        g.debugWave(wave);
        g.debugAdvance(5200);
        look();
        for (const weapon of ["pistol", "shotgun", "burst", "sniper", "grenade"] as const) {
          g.setWeapon(weapon);
          const t = g.debug().targets[0];
          if (t) g.aimAt(t.x, t.y);
          g.fire();
          g.debugAdvance(40);
          if (weapon === "pistol" || weapon === "burst") look();
          g.debugAdvance(700);
        }
        look();
      }
      // Let a software renderer finish these frames now, or the next test's page waits for them.
      const gl = document.querySelector("canvas")!.getContext("webgl2")!;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return { calls, programs: [...new Set(programs)] };
    });
    expect(result.calls).toBeLessThanOrEqual(budget);
    expect(result.programs).toHaveLength(1);
  });
