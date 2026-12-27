import { expect, test } from "@playwright/test";
import type {} from "./mad-shot.spec";
import { cycleBeat, FIGURES, FLOOR, GAME_CONFIG, survivalWave, WAVES } from "../src/envi9/game/config";

test.describe.configure({ timeout: 120_000 });

const waves = Array.from({ length: 60 }, (_, i) => survivalWave(i));

test("Waves grow by the plan: attackers, population, a five-wave cycle, and hard floors on every timer", () => {
  expect(waves.slice(0, 7).every((w) => w.attackers === 1)).toBe(true);
  expect(waves.slice(7).every((w) => w.attackers === 2)).toBe(true);
  expect(Math.max(...waves.slice(0, 9).map((w) => w.active))).toBe(3);
  expect(waves.slice(9).every((w) => w.active === 4)).toBe(true);
  for (const w of waves.slice(2)) {
    expect(w.warn).toBeGreaterThanOrEqual(FLOOR.warn);
    expect(w.exposure).toBeGreaterThanOrEqual(FLOOR.exposure);
    expect(w.spawn).toBeGreaterThanOrEqual(FLOOR.spawn);
    expect(w.recover).toBeGreaterThanOrEqual(FLOOR.recover);
  }
  waves.forEach((w, i) => {
    if (i < WAVES.length) return;
    const beat = cycleBeat(i);
    // The breather is the smallest street of its cycle, the peak the largest, and only the last beat brings two captains.
    const cycle = waves.slice(i - beat, i - beat + 5).map((x) => x.roster.length);
    if (beat === 3) expect(w.roster.length).toBe(Math.min(...cycle));
    if (beat === 2) expect(w.roster.length).toBe(Math.max(...cycle));
    expect(w.roster.filter((kind) => kind === "elite").length >= 2).toBe(beat === 4);
    const next = waves[i + 5];
    if (!next) return;
    expect(next.roster.length).toBeGreaterThanOrEqual(w.roster.length);
    for (const key of ["warn", "exposure", "spawn", "recover", "gap"] as const) expect(next[key]).toBeLessThanOrEqual(w[key]);
  });
});

test("Played through wave 16: attacks are spaced and announced, the street stays full, and nobody blocks the queue", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const seen = await page.evaluate(() => {
    const streets: { attacking: number; closest: number; silent: number; active: number; kinds: string[]; stalled: number }[] = [];
    const posts: Record<string, { flank: number; all: number }> = {};
    const before = new Map<object, string>();
    let last = -1e9,
      shootAt = 0,
      waiting = 0;
    const result = window.__jokerGame.debugPlay(
      5,
      (g, push) => {
        g.lives = 3;
        const s = (streets[g.index] ??= { attacking: 0, closest: 1e9, silent: 0, active: 0, kinds: [], stalled: 0 });
        const out = g.enemies.filter((e) => e.state !== "hidden");
        const attacking = out.filter((e) => e.state === "warn" || e.state === "salvo");
        s.attacking = Math.max(s.attacking, attacking.length);
        s.active = Math.max(s.active, out.length);
        // Room on the street, somebody still to come and time up: he should be on his way.
        waiting = g.active && g.toCome.length && out.length < g.encounter.active && g.clock > g.nextSpawn ? waiting + 1 : 0;
        s.stalled = Math.max(s.stalled, waiting);
        for (const e of g.enemies) {
          const was = before.get(e) ?? "hidden";
          if (was === e.state) continue;
          before.set(e, e.state);
          if ((was === "hidden" || was === "hit") && e.state !== "hidden") s.kinds.push(e.rig.kind);
          if (e.state === "warn") {
            s.closest = Math.min(s.closest, g.clock - last);
            last = g.clock;
            const tally = (posts[e.rig.kind] ??= { flank: 0, all: 0 });
            tally.all++;
            if (Math.abs(e.lane) === 2) tally.flank++;
          }
          if (e.state === "salvo" && was !== "warn") s.silent++;
        }
        if (!g.active || g.clock < shootAt) return;
        const target = g.targetable()[0];
        if (!target) return;
        for (const key of ["pistol", "sniper"] as const) g.arsenal.rack[key].loaded = 4;
        const at = g.toScreen(target.rig.head.getWorldPosition(g.aimPoint.clone()));
        push("aim", at.x / g.size.w, at.y / g.size.h);
        push("press");
        push("release");
        shootAt = g.clock + 900;
        if (g.index >= 16) g.lives = 0;
      },
      60 * 60 * 20,
    )!;
    return { streets: streets.slice(0, 16), posts, wave: result.wave };
  });
  expect(seen.wave).toBeGreaterThanOrEqual(16);
  seen.streets.forEach((s, i) => {
    const w = waves[i];
    expect(s.attacking, `attackers on wave ${i + 1}`).toBeLessThanOrEqual(w.attackers);
    expect(s.active, `population on wave ${i + 1}`).toBeLessThanOrEqual(w.active);
    expect(s.closest, `spacing on wave ${i + 1}`).toBeGreaterThanOrEqual(GAME_CONFIG.attackSpacing);
    expect(s.silent).toBe(0);
    // Everybody on the roster turned up, whatever the order.
    expect([...s.kinds].sort(), `roster of wave ${i + 1}`).toEqual([...w.roster].sort());
  });
  const late = seen.streets.slice(9);
  expect(Math.max(...late.map((s) => s.active))).toBe(4);
  expect(Math.max(...late.map((s) => s.attacking))).toBe(2);
  // Two seconds at most with a free place on the street and someone waiting for it.
  expect(Math.max(...seen.streets.map((s) => s.stalled))).toBeLessThanOrEqual(120);
  const flank = (kind: string) => seen.posts[kind].flank / seen.posts[kind].all;
  expect(flank("scout")).toBeGreaterThan(0.6);
  expect(flank("heavy")).toBeLessThan(0.3);
  expect(flank("scout")).toBeGreaterThan(flank("patrol"));
});

test("Every street can fill its places from the figures built", () => {
  for (const w of waves) {
    const usable = w.roster.reduce<Record<string, number>>((n, kind) => ({ ...n, [kind]: Math.min(FIGURES[kind], (n[kind] ?? 0) + 1) }), {});
    expect(Object.values(usable).reduce((a, b) => a + b)).toBeGreaterThanOrEqual(w.active);
  }
});

test("The warning names both attackers", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const warnings = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    const found: string[] = [];
    for (let seed = 1; seed < 9 && found.length < 3; seed++) {
      g.debugWave(12, seed);
      g.cover(true);
      for (let i = 0; i < 400 && g.debug().phase === "playing"; i++) {
        g.debugAdvance(50);
        const d = g.debug();
        const attackers = d.actors.filter((a) => a.state === "warn" || a.state === "salvo");
        if (attackers.length === 2) {
          found.push(d.warning);
          break;
        }
      }
    }
    return found;
  });
  expect(warnings.length).toBe(3);
  for (const text of warnings)
    expect(text).toMatch(/^(Left flank|Left|Centre|Right|Right flank) \+ (Left|Centre|Right|Right flank) · (Move!|Take cover!|Cover under fire!)$/);
});

test("A covered Joker is only ever hit from a flank, and the best score survives a reload", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const result = await page.evaluate(() => {
    const G = window.__jokerGame;
    G.setMuted(true);
    const hits = { rear: 0, flank: 0, blocked: 0 };
    for (let seed = 1; seed <= 6; seed++) {
      let lives = 3,
        behind = 0;
      G.debugPlay(
        seed,
        (g, push) => {
          // Civilians first: only officers shoot back.
          if (g.index < 2) {
            const t = g.targetable()[0];
            if (!t || g.steps % 30) return;
            const at = g.toScreen(t.rig.head.getWorldPosition(g.aimPoint.clone()));
            push("aim", at.x / g.size.w, at.y / g.size.h);
            push("press");
            push("release");
            return;
          }
          // Down for longer than a bolt's flight, so it was fired at a covered Joker.
          if (g.lives < lives && behind > 45) hits[g.fate.endsWith("flank") ? "flank" : "rear"]++;
          lives = g.lives;
          behind = g.covered ? behind + 1 : 0;
          hits.blocked = Math.max(hits.blocked, g.blocked);
          if (!g.hiding && g.active) {
            if (g.shelter.hp) push("cover", true);
            else if (Math.abs(g.x - g.lane * 4.6) < 0.1) push("move", g.lane < 1 ? 1 : -1, true);
          }
        },
        60 * 90,
      );
    }
    // A real round this time, so its score is saved.
    G.startRound(3);
    for (let i = 0; i < 400 && G.debug().phase !== "over"; i++) {
      const t = G.debug().targets[0];
      // Wave 3 brings officers; from there he just stands and waits.
      if (t && G.debug().level < 3) {
        G.aimAt(t.x, t.y);
        G.fire();
      }
      G.debugAdvance(300);
    }
    return { hits, score: G.debug().score, phase: G.debug().phase };
  });
  expect(result.hits.rear).toBe(0);
  expect(result.hits.flank).toBeGreaterThan(0);
  expect(result.hits.blocked).toBeGreaterThan(2);
  expect(result.phase).toBe("over");
  expect(result.score).toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Start game" })).toBeVisible({ timeout: 40_000 });
  expect(await page.evaluate(() => Number(localStorage.getItem("envi9-joker-best")))).toBe(result.score);
});
