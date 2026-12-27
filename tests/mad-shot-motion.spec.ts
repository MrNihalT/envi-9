import { expect, test, type Page } from "@playwright/test";
import type {} from "./mad-shot.spec";
import { GAME_CONFIG, GAITS, order, WEAPONS } from "../src/envi9/game/config";
import { footAt } from "../src/envi9/game/gait";

test.describe.configure({ timeout: 120_000 });

async function play(page: Page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
}

test("A foot on the ground goes back as fast as the body goes forward, in every gait", () => {
  for (const { reach, duty } of Object.values(GAITS)) {
    // One cycle covers this much ground, so the phase moves on by distance / cycle.
    const cycle = (2 * reach) / duty;
    for (let i = 1; i < 50; i++) {
      const p = (i / 50) * duty;
      const slip = p * cycle + reach * footAt(p, duty).along - reach;
      expect(Math.abs(slip)).toBeLessThan(1e-9);
      expect(footAt(p, duty).lift).toBe(0);
    }
    expect(footAt((1 + duty) / 2, duty).lift).toBe(1);
  }
});

test("Every gun kicks differently", () => {
  for (const key of ["slide", "flip", "time", "camera", "settle"] as const)
    expect(new Set(order.map((gun) => WEAPONS[gun].kick[key])).size, key).toBe(order.length);
});

test("Lane changes speed up and brake, take as long as before, and the feet hold the ground", async ({ page }) => {
  await play(page);
  const runs = await page.evaluate(({ lane, duties }) => {
    const result: Record<string, { ms: number; top: number; first: number; slip: number; planted: number; steps: number }> = {};
    for (const fast of [false, true]) {
      const r = { ms: 0, top: 0, first: 0, slip: 0, planted: 0, steps: 0 };
      let from = 0,
        x = 0;
      const last: { x: number; planted: boolean }[] = [];
      window.__jokerGame.debugPlay(
        1,
        (g, push) => {
          g.lives = 3;
          if (g.steps === 60) {
            push("move", 1, fast);
            from = g.clock;
            x = g.x;
          }
          if (g.steps <= 60 || r.ms) return;
          const speed = ((g.x - x) / (1000 / 60)) * 1000;
          x = g.x;
          r.steps++;
          if (r.steps === 1) r.first = speed;
          r.top = Math.max(r.top, speed);
          // Each foot's place on the street, one hip-length below its hip, while it should be planted.
          const duty = duties[Number(fast)];
          g.legs(g.world.joker.root).forEach((hip, i) => {
            hip.updateWorldMatrix(true, false);
            const foot = hip.localToWorld(g.aimPoint.clone().set(0, -hip.userData.y, 0));
            const planted = (g.gait.phase + i / 2) % 1 < duty && g.gait.weight > 0.95 && speed > 3;
            if (planted && last[i]?.planted) {
              r.slip += Math.abs(foot.x - last[i].x);
              r.planted += speed / 60;
            }
            last[i] = { x: foot.x, planted };
          });
          if (Math.abs(g.x - lane) < 0.02) {
            r.ms = g.clock - from;
            g.phase = "over";
          }
        },
        600,
      );
      result[fast ? "sprint" : "walk"] = r;
    }
    return result;
  }, { lane: GAME_CONFIG.lane, duties: [GAITS.walk.duty, GAITS.sprint.duty] });
  expect(runs.walk.ms).toBeGreaterThan(920 * 0.9);
  expect(runs.walk.ms).toBeLessThan(920 * 1.1);
  expect(runs.sprint.ms).toBeGreaterThan(580 * 0.9);
  expect(runs.sprint.ms).toBeLessThan(580 * 1.1);
  for (const r of Object.values(runs)) {
    expect(r.first).toBeLessThan(r.top * 0.4);
    expect(r.planted).toBeGreaterThan(0.5);
    // Turning his hips moves the feet a little; clock-driven legs slid by most of the distance.
    expect(r.slip / r.planted).toBeLessThan(0.25);
  }
});

test("Enemies fall three ways: spun away from the side hit, thrown back by heavy guns, folded by the legs", async ({ page }) => {
  await play(page);
  const falls = await page.evaluate(() => {
    const seen: Record<string, { kind: string; side: number; ms: number }> = {};
    const cases = [
      { name: "revolver, left shoulder", gun: "pistol", x: 0.25, leg: false },
      { name: "revolver, right shoulder", gun: "pistol", x: -0.25, leg: false },
      { name: "shotgun", gun: "shotgun", x: 0, leg: false },
      { name: "legs", gun: "pistol", x: 0, leg: true },
    ] as const;
    for (const { name, gun, x, leg } of cases) {
      let target: { state: string } | undefined,
        fell = 0;
      window.__jokerGame.debugPlay(
        2,
        (g, push) => {
          if (g.steps === 1) push("weapon", gun);
          if (!target) {
            const e = g.targetable()[0];
            if (!e || g.clock - g.since < 2500) return;
            e.wounds.leg = true;
            const at = (leg ? e.rig.legbox : e.rig.hitbox).getWorldPosition(g.aimPoint.clone());
            // Across the figure, in its own frame: it may not face straight up the street.
            at.x += x * Math.cos(e.rig.root.rotation.y);
            const spot = g.toScreen(at);
            push("aim", spot.x / g.size.w, spot.y / g.size.h);
            push("press");
            push("release");
            target = e;
            return;
          }
          const e = g.enemies.find((a) => a === target)!;
          if (e.state === "hit" && !fell) {
            fell = g.clock;
            seen[name] = { ...e.fall, ms: 0 };
          }
          if (fell && e.state !== "hit") {
            seen[name].ms = g.clock - fell;
            g.phase = "over";
          }
        },
        900,
      );
    }
    return seen;
  });
  expect(falls["revolver, left shoulder"]).toMatchObject({ kind: "spin", side: 1 });
  expect(falls["revolver, right shoulder"]).toMatchObject({ kind: "spin", side: -1 });
  expect(falls.shotgun.kind).toBe("thrown");
  expect(falls.legs.kind).toBe("fold");
  for (const fall of Object.values(falls)) expect(fall.ms).toBeLessThanOrEqual(380);
});

test("Poses never decide anything: the same round with reduced motion ends exactly the same", async ({ page }) => {
  const round = () =>
    page.evaluate(() => {
      let bob = 0,
        shot = 0;
      const r = window.__jokerGame.debugPlay(
        11,
        (g, push) => {
          bob = Math.max(bob, g.world.joker.torso.position.z);
          if (g.steps % 97 === 0) push("move", g.steps % 2 ? 1 : -1, g.steps % 3 === 0);
          if (g.steps % 140 === 0) push("cover", g.steps % 280 === 0);
          if (g.clock < shot) return;
          shot = g.clock + 420;
          push("weapon", (["pistol", "shotgun", "burst", "sniper", "grenade"] as const)[Math.floor(g.steps / 400) % 5]);
          const target = g.hittable()[0];
          if (!target) return;
          // A little off, so the edge of a hitbox or a crate decides some of the shots.
          const at = target.rig.hitbox.getWorldPosition(g.aimPoint.clone());
          at.x += Math.sin(g.steps) * 0.6;
          const spot = g.toScreen(at);
          push("aim", spot.x / g.size.w, spot.y / g.size.h);
          push("press");
          push("release");
        },
        60 * 150,
      )!;
      return { bob, result: { score: r.score, wave: r.wave, lives: r.lives, shots: r.shots, landed: r.landed, clock: r.clock } };
    });
  await play(page);
  const full = await round();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await play(page);
  const reduced = await round();
  expect(full.result.shots).toBeGreaterThan(40);
  expect(reduced.result).toEqual(full.result);
  // The slide into cover is one of the things reduced motion leaves out.
  expect(full.bob).toBeGreaterThan(0.2);
  expect(reduced.bob).toBeLessThan(0.2);
});
