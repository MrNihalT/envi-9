import { expect, test, type Page } from "@playwright/test";
import type {} from "./mad-shot.spec";

/** One test for each bug fixed in the 2026-12 upgrade. Each failed on the version before its fix. */
test.describe.configure({ timeout: 90_000 });

async function play(page: Page) {
  // A fixed landscape frame keeps every firing position in view.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    g.startRound();
  });
}

test("A Jester Burst that lands keeps the combo when its last rounds hit nothing", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    const combos: number[] = [];
    g.setWeapon("burst");
    for (let i = 0; i < 400 && combos.length < 3; i++) {
      const t = g.debug().targets.find((x) => x.state === "track");
      if (t) {
        g.aimAt(t.zones.head.x, t.zones.head.y);
        g.fire();
        g.debugAdvance(450);
        combos.push(g.debug().combo);
      } else g.debugAdvance(50);
      if (g.debug().level > 1) break;
    }
    // A volley with no hit at all still breaks the streak.
    g.startRound();
    g.setWeapon("burst");
    let t;
    for (let i = 0; i < 200 && !(t = g.debug().targets.find((x) => x.state === "track")); i++) g.debugAdvance(50);
    g.aimAt(t!.zones.head.x, t!.zones.head.y);
    g.fire();
    g.debugAdvance(450);
    const streak = g.debug().combo;
    g.aimAt(0.5, 0.93);
    g.fire();
    g.debugAdvance(450);
    return { combos, streak, wasted: g.debug().combo };
  });
  // One trigger pull raises the combo once for each enemy, however many of its rounds hit him.
  expect(result.combos).toEqual([1, 2, 3]);
  expect(result.streak).toBe(1);
  expect(result.wasted).toBe(0);
});

test("Slow motion runs on a 3 s focus meter that reselecting the rifle can't refill", async ({ page }) => {
  await play(page);
  // Real time matters here: a small frame keeps software-rendered frames short.
  await page.setViewportSize({ width: 400, height: 300 });
  const result = await page.evaluate(async () => {
    const g = window.__jokerGame;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    g.setWeapon("sniper");
    const loaded = g.debug().loaded;
    const start = performance.now();
    let scoped = 0,
      last = start;
    for (let i = 0; i < 6; i++) {
      g.pressTrigger();
      for (let k = 0; k < 20; k++) {
        await wait(50);
        const now = performance.now();
        if (g.debug().scope) scoped += now - last;
        last = now;
      }
      g.setWeapon("sniper");
    }
    return { share: scoped / (last - start), spent: loaded - g.debug().loaded, focus: g.debug().focus };
  });
  // The full 3 s plus the little that refills between presses is at most two thirds; without a meter all of it is slow.
  expect(result.share).toBeGreaterThan(0.1);
  expect(result.share).toBeLessThan(0.75);
  expect(result.focus).toBeLessThan(0.6);
  // Running dry fires the scoped round, so the trick now costs ammunition too.
  expect(result.spent).toBeGreaterThan(0);
});

test("Hold C covers, browser shortcuts stay with the browser, and game keys are kept from it between streets", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    const key = (type: string, k: string, init: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, ...init });
      document.querySelector("canvas")!.dispatchEvent(event);
      return event.defaultPrevented;
    };
    g.debugAdvance(200);
    key("keydown", "c");
    g.debugAdvance(500);
    const held = g.debug().duck;
    key("keyup", "c");
    g.debugAdvance(500);
    const up = g.debug().duck;
    key("keydown", "Control", { ctrlKey: true });
    g.debugAdvance(500);
    const control = g.debug().duck;
    const shortcuts = ["w", "r", "1", "s", "d", "p"].map((k) => key("keydown", k, { ctrlKey: true }));
    g.debugAdvance(1500);
    const afterShortcuts = { x: g.debug().x, phase: g.debug().phase };
    // Clear the first street, then press keys during the run.
    for (let i = 0; i < 400 && !g.debug().running; i++) {
      const t = g.debug().targets[0];
      if (t) {
        g.aimAt(t.zones.head.x, t.zones.head.y);
        g.fire();
      }
      g.debugAdvance(100);
    }
    return {
      held,
      up,
      control,
      shortcuts,
      afterShortcuts,
      running: g.debug().running,
      onTheRun: ["r", " ", "arrowdown", "w"].map((k) => key("keydown", k)),
      reload: key("keydown", "r", { ctrlKey: true }),
    };
  });
  expect(result.held).toBeGreaterThan(0.9);
  expect(result.up).toBeLessThan(0.1);
  expect(result.control).toBeLessThan(0.1);
  expect(result.shortcuts).toEqual([false, false, false, false, false, false]);
  expect(result.afterShortcuts).toEqual({ x: 0, phase: "playing" });
  expect(result.running).toBe(true);
  expect(result.onTheRun).toEqual([true, true, true, true]);
  expect(result.reload).toBe(false);
});

test("Letting go of one peek key keeps the peek on the other", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    const key = (type: string, k: string) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
    const duck = () => {
      g.debugAdvance(500);
      return Math.round(g.debug().duck);
    };
    g.cover(true);
    const steps = [duck()];
    key("keydown", "a");
    key("keydown", "d");
    steps.push(duck());
    key("keyup", "a");
    steps.push(duck());
    key("keyup", "d");
    steps.push(duck());
    // The touch arrows follow the same rule.
    g.arrowDown(-1);
    g.arrowDown(1);
    g.arrowUp(1, false);
    steps.push(duck());
    g.arrowUp(-1, false);
    steps.push(duck());
    return steps;
  });
  expect(result).toEqual([1, 0, 0, 1, 0, 1]);
});

test("A wounded officer waits his turn to attack, and only from a firing position", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    let most = 0,
      wounds = 0;
    const strays: string[] = [];
    for (let round = 0; round < 6; round++) {
      g.startRound();
      for (let i = 0; i < 900; i++) {
        const d = g.debug();
        if (d.phase !== "playing" || d.level > 5) break;
        const attackers = d.actors.filter((a) => a.state === "warn" || a.state === "salvo");
        if (d.level < 8) most = Math.max(most, attackers.length);
        for (const a of attackers)
          if (Math.min(Math.abs(a.depth + 6.77), Math.abs(a.depth + 3.51)) > 0.05) strays.push(a.kind + " " + a.depth.toFixed(2));
        wounds = Math.max(wounds, d.wounded);
        if (!d.loaded) g.reload();
        else {
          // Goons go down as usual; every unhurt officer in view, moving or not, takes one in the leg.
          const goon = d.level < 3 && d.targets[0];
          const officer = d.level >= 3 && d.marks.find((m) => !m.wounded);
          const at = goon ? goon.zones.head : officer ? officer.leg : null;
          if (at) {
            g.aimAt(at.x, at.y);
            g.fire();
          }
        }
        g.debugAdvance(50);
      }
    }
    return { most, wounds, strays: strays.slice(0, 5) };
  });
  expect(result.wounds).toBeGreaterThan(1);
  expect(result.most).toBe(1);
  expect(result.strays).toEqual([]);
});

test("Every gun slides back on recoil, and the Joker cheers a cleared street", async ({ page }) => {
  await play(page);
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    const slides: Record<string, number> = {};
    for (const weapon of ["pistol", "shotgun", "burst", "sniper", "grenade"] as const) {
      g.setWeapon(weapon);
      g.aimAt(0.5, 0.93);
      g.fire();
      g.debugAdvance(25);
      slides[weapon] = g.debug().recoil;
      g.debugAdvance(1200);
    }
    g.startRound();
    let cheer = 0;
    for (let i = 0; i < 600 && g.debug().level === 1; i++) {
      const t = g.debug().targets[0];
      if (t) {
        g.aimAt(t.zones.head.x, t.zones.head.y);
        g.fire();
      }
      g.debugAdvance(50);
      if (g.debug().running) cheer = Math.min(cheer, g.debug().leftArm);
    }
    return { slides, cheer };
  });
  for (const [weapon, slide] of Object.entries(result.slides)) expect(slide, weapon).toBeGreaterThan(0.03);
  expect(result.cheer).toBeLessThan(-0.8);
});
