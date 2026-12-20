import { expect, test } from "@playwright/test";
import type { JokerGame } from "../src/envi9/game/engine";
import { Arsenal } from "../src/envi9/game/arsenal";
import { order, WEAPONS } from "../src/envi9/game/config";

declare global {
  interface Window {
    __jokerGame: JokerGame;
  }
}
test.describe.configure({ timeout: 90_000 });

test("Only confirmed streaks and wave supplies fill reserves", () => {
  for (const key of order) {
    const rack = new Arsenal();
    rack.weapon = key;
    const spec = WEAPONS[key];
    rack.ammo.reserve = 0;
    for (const streak of [0, 1, 2, 3, 4]) expect(rack.reward(streak)).toBe("");
    rack.reward(key === "shotgun" ? 10 : 5);
    expect(rack.ammo.reserve).toBe(spec.reward);
    rack.ammo.loaded = 0;
    rack.supply(4);
    expect(rack.ammo).toEqual({ loaded: spec.capacity, reserve: spec.reward + spec.bonus[4] });
    for (let i = 0; i < 12; i++) rack.supply(5);
    expect(rack.ammo.reserve).toBe(spec.reserve);
  }
});

test("Mad Shot campaign, cover, loss, restart and victory", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".jg-pause")).toBeVisible();
  await page.keyboard.press("p");
  await expect(page.locator('[data-phase="playing"]')).toBeVisible();
  const report = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    for (const key of ["pistol", "shotgun", "burst"] as const) {
      g.setWeapon(key);
      g.aimAt(0.5, 0.15);
      g.fire();
      g.debugAdvance(500);
      g.reload();
      const a = g.debug();
      g.fire();
      g.debugAdvance(1700);
      const b = g.debug();
      if (!a.reload || b.loaded <= a.loaded || b.shots !== a.shots) throw Error("Reload failed for " + key);
    }
    g.startRound();
    const run = () => {
      for (let i = 0; i < 500; i++) {
        const d = g.debug();
        if (d.phase === "over" || (d.level === 3 && d.warning)) break;
        const t = d.targets[0];
        if (t && d.level < 3) {
          if (t.x < 0.03 || t.x > 0.97 || t.y < 0.1 || t.y > 0.93) throw Error("Target out of bounds");
          g.aimAt(t.x, t.y);
          if (!d.loaded) g.reload();
          else g.fire();
        }
        g.debugAdvance(270);
      }
    };
    run();
    const warning = g.debug().targets.find((t) => t.state === "warn");
    if (!warning) throw Error("Missing warning");
    g.debugAdvance(warning.until - 65);
    g.cover(true);
    g.debugAdvance(810);
    const safe = g.debug();
    g.move(1, true);
    g.debugAdvance(1000);
    const moved = g.debug();
    g.move(-1);
    g.debugAdvance(400);
    const exposed = g.debug();
    const target = exposed.targets[0];
    if (!target) throw Error("No target to peek at");
    g.aimAt(target.x, target.y);
    g.fire();
    const hit = g.debug().hits > exposed.hits;
    g.cover(false);
    g.debugAdvance(45000);
    return { safe: safe.lives, blocked: safe.blocked, from: safe.cover, to: moved.cover, peek: exposed.cover, hit, lost: g.debug().lives };
  });
  expect(report).toMatchObject({ safe: 3, blocked: 1, peek: "Exposed", hit: true, lost: 0 });
  expect(report.from).not.toEqual(report.to);
  await page.getByRole("button", { name: "Play again" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    const streets = new Set<number>();
    let travelled = false;
    for (let i = 0; i < 500; i++) {
      const d = g.debug();
      streets.add(d.level);
      if (d.running && d.z < 60 && d.z > 48) travelled = true;
      if (d.phase === "over") break;
      const t = d.targets[0];
      if (t) {
        g.aimAt(t.x, t.y);
        if (!d.loaded) g.reload();
        else g.fire();
      }
      g.debugAdvance(270);
    }
    return { streets: [...streets], travelled, best: Number(localStorage.getItem("envi9-joker-best")), score: g.debug().score };
  });
  expect(result.streets).toEqual([1, 2, 3, 4, 5, 6]);
  expect(result.travelled).toBe(true);
  expect(result.best).toBe(result.score);
  await expect(page.getByRole("heading", { name: "Victory!" })).toBeVisible();
  await page.getByRole("button", { name: "Exit to ENVI" }).click();
  await expect(page).toHaveURL("/");
});
