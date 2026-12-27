import { expect, test, type Page } from "@playwright/test";
import type {} from "./mad-shot.spec";
import { Arsenal } from "../src/envi9/game/arsenal";
import { SCORE } from "../src/envi9/game/config";
import { addScore, scoreHit } from "../src/envi9/game/score";

test.describe.configure({ timeout: 90_000 });

const tally = () => ({ score: 0, hits: 0, combo: 0, bestCombo: 0, arsenal: new Arsenal(), play: () => {}, quip: () => {} });

test("The worked example in the spec: four revolver hits, one a bullseye, then a shotgun blast into two enemies", () => {
  const g = tally();
  const points = [
    { damage: 2 },
    { damage: 2, bullseye: true },
    { damage: 2 },
    { damage: 2 },
    // The shell does 4, but a patrol officer only has 2 left to lose; the heavy behind him takes all 4.
    { damage: 2 },
    { damage: 4, extra: true },
  ].map((hit) => scoreHit(g, hit));
  expect(points).toEqual([100, 175, 200, 200, 300, 750]);
  expect(g.score).toBe(1725);
});

test("Multipliers step at 3, 5 and 8, repeat hits in one pull don't raise the combo, and the score stops at the maximum", () => {
  const g = tally();
  expect(Array.from({ length: 9 }, () => scoreHit(g, { damage: 1 }) / SCORE.perHp)).toEqual([1, 1, 2, 2, 3, 3, 3, 4, 4]);
  scoreHit(g, { damage: 1, again: true });
  expect([g.combo, g.hits]).toEqual([9, 10]);
  // Half a point of damage (a round into a riot shield) still scores whole numbers.
  const half = tally();
  expect(scoreHit(half, { damage: 0.5 })).toBe(25);
  g.score = SCORE.max - 10;
  addScore(g, 500);
  expect(g.score).toBe(SCORE.max);
});

async function play(page: Page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
}

test("Every weapon earns the same for the same enemy, and firing into a riot shield never beats going round it", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    /** Points for taking down the first enemy of a wave, aiming at one zone of the body. */
    const takeDown = (wave: number, weapon: Parameters<typeof g.setWeapon>[0], zone: "head" | "body") => {
      g.debugWave(wave);
      g.setWeapon(weapon);
      for (let i = 0; i < 1200 && !g.debug().down && g.debug().phase === "playing"; i++) {
        const now = g.debug();
        const t = now.targets[0];
        if (now.warning) g.cover(true);
        else if (now.cover !== "Open") g.cover(false);
        if (t && t.state === "track") {
          // The top of the head is no bullseye; the middle of the body is behind the shield.
          const y = zone === "head" ? t.zones.head.y - 0.028 : t.y + (t.zones.leg.y - t.zones.head.y) * 0.17;
          g.aimAt(t.x, y);
          g.fire();
          if (weapon === "grenade") g.debugAdvance(3700);
        }
        g.debugAdvance(60);
        if (!g.debug().loaded) g.reload();
      }
      return { score: g.debug().score - g.debug().smashed * 50, down: g.debug().down }; // a blast breaks scenery too
    };
    return {
      goon: (["pistol", "shotgun", "burst", "sniper", "grenade"] as const).map((gun) => takeDown(1, gun, "head")),
      shield: { sniper: takeDown(5, "sniper", "head"), pistol: takeDown(5, "pistol", "body"), burst: takeDown(5, "burst", "body") },
    };
  });
  expect(result.goon).toEqual(Array(5).fill({ score: 100, down: 1 }));
  expect(result.shield.sniper).toEqual({ score: 200, down: 1 });
  // The same 4 HP whichever way: only the longer streak differs, and at most one bullseye over the shield's edge.
  expect(result.shield.pistol.down).toBe(1);
  expect(result.shield.pistol.score).toBeLessThanOrEqual(475);
  // The burst also arcs to other officers, so this only guards against the old 4,350.
  expect(result.shield.burst.down).toBeGreaterThan(0);
  expect(result.shield.burst.score).toBeLessThanOrEqual(800);
});

test("Early presses are remembered for 150 ms, and changing guns drops a reload without giving rounds", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    const from = (setup: () => void) => {
      g.debugWave(1);
      setup();
    };
    const shots = () => g.debug().shots;
    // 100 ms before the revolver is ready again: fires once by itself. 200 ms before: forgotten.
    from(() => (g.fire(), g.debugAdvance(145), g.fire()));
    const during = shots();
    g.debugAdvance(400);
    const remembered = [during, shots()];
    from(() => (g.fire(), g.debugAdvance(45), g.fire(), g.debugAdvance(600)));
    const forgotten = shots();
    // A weapon press during a volley waits for its last round.
    from(() => (g.setWeapon("burst"), g.debugAdvance(20), g.fire(), g.debugAdvance(60), g.setWeapon("shotgun")));
    const early = g.debug().weapon;
    g.debugAdvance(200);
    const late = [g.debug().weapon, shots()];
    // So does a reload.
    from(() => (g.setWeapon("burst"), g.fire(), g.debugAdvance(60), g.reload(), g.debugAdvance(180)));
    const reloading = g.debug().reload > 0;
    // Changing guns in the middle of a reload.
    from(() => (g.fire(), g.debugAdvance(300), g.reload(), g.debugAdvance(400)));
    const before = g.debug().ammo.pistol;
    const old = { ...before };
    g.setWeapon("shotgun");
    g.debugAdvance(1200);
    const after = g.debug();
    const dropped = { weapon: after.weapon, reload: after.reload, same: JSON.stringify(after.ammo.pistol) === JSON.stringify(old), loaded: old.loaded };
    // Picking the gun already in hand doesn't.
    g.setWeapon("pistol");
    g.reload();
    g.debugAdvance(100);
    g.setWeapon("pistol");
    const kept = g.debug().reload > 0;
    return { remembered, forgotten, early, late, reloading, dropped, kept };
  });
  expect(result).toEqual({
    remembered: [1, 2],
    forgotten: 1,
    early: "burst",
    late: ["shotgun", 3],
    reloading: true,
    dropped: { weapon: "shotgun", reload: 0, same: true, loaded: 7 },
    kept: true,
  });
});

test("Clearing a street pays for staying unhurt and for accuracy, and the banner says so", async ({ page }) => {
  await play(page);
  const clear = (misses: number) =>
    page.evaluate((misses) => {
      const g = window.__jokerGame;
      g.setMuted(true);
      g.debugWave(1);
      for (let i = 0; i < misses; i++) {
        g.aimAt(0.5, 0.93);
        g.fire();
        g.debugAdvance(300);
      }
      let before = 0;
      for (let i = 0; i < 1200 && !g.debug().running; i++) {
        const t = g.debug().targets[0];
        if (t) {
          before = g.debug().score;
          g.aimAt(t.x, t.zones.head.y - 0.028);
          g.fire();
        }
        g.debugAdvance(300);
      }
      const end = g.debug();
      return { banner: end.banner, gained: end.score - before };
    }, misses);
  // The last goon is the third hit in a row: 200 points on top of the street's.
  expect(await clear(0)).toEqual({ banner: "Street clear +500 · Untouched +250 · Sharp +250", gained: 1200 });
  await expect(page.locator(".jg-banner")).toHaveText("Street clear +500 · Untouched +250 · Sharp +250");
  expect(await clear(2)).toEqual({ banner: "Street clear +500 · Untouched +250", gained: 950 });
});
