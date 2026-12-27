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
    // A new street hands out a few rounds; the magazine is then filled from the reserve, not for free.
    const total = spec.reward + spec.bonus[4];
    const loaded = Math.min(spec.capacity, total);
    expect(rack.ammo).toEqual({ loaded, reserve: total - loaded });
    for (let i = 0; i < 60; i++) rack.supply(i + 5);
    expect(rack.ammo.reserve).toBe(spec.reserve);
  }
});

test("Breaking a police post interrupts fire, reroutes runners and leaves officers exposed when all posts fall", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    g.startRound();
    for (let i = 0; i < 280; i++) {
      const d = g.debug();
      if (d.level === 3 && d.warning && d.targets.length >= 2) break;
      const t = d.targets[0];
      if (t && d.level < 3) {
        g.aimAt(t.x, t.y);
        g.fire();
      }
      g.debugAdvance(150);
    }
    const before = g.debug();
    const officer = before.actors.find((a) => a.state === "warn");
    if (!officer) throw Error("No officer aiming");
    const runner = () => g.debug().actors.find((a) => a.id === officer.id)!;
    const shootPost = (lane: number) => {
      if (!g.debug().loaded) {
        g.reload();
        g.debugAdvance(1000);
      }
      const post = g.debug().posts.find((p) => p.lane === lane)!;
      g.aimAt(post.x, post.y);
      g.fire();
      g.debugAdvance(280);
      return g.debug().posts.find((p) => p.lane === lane)!;
    };
    const first = shootPost(officer.post);
    const second = shootPost(officer.post);
    const broken = shootPost(officer.post);
    const fleeing = runner();
    const interrupted = !g.debug().warning && g.debug().hits === before.hits;
    for (let i = 0; i < 3; i++) shootPost(fleeing.post);
    const rerouted = runner();
    for (let i = 0; i < 3; i++) shootPost(rerouted.post);
    for (const post of g.debug().posts.filter((p) => p.hp)) {
      for (let i = 0; i < 3; i++) shootPost(post.lane);
    }
    g.debugAdvance(3000);
    const open = g.debug();
    g.startRound();
    return {
      wear: [first.hp, second.hp, broken.hp],
      damaged: first.damaged && second.damaged,
      interrupted,
      rerouted:
        fleeing.state === "relocate" && rerouted.state === "relocate" && new Set([officer.post, fleeing.post, rerouted.post]).size === 3,
      destroyed: open.posts.filter((p) => p.wreck && !p.hp && !p.solid && !p.damaged).length,
      exposed: open.targets.length,
      reset: g.debug().posts.every((p) => p.hp === 6 && p.solid && !p.damaged && !p.wreck),
    };
  });
  expect(result).toEqual({ wear: [4, 2, 0], damaged: true, interrupted: true, rerouted: true, destroyed: 5, exposed: 2, reset: true });
});

test("Mad Shot alleys, cover destruction, Wild Chain and survival beyond the street pool", async ({ page }) => {
  // The game-over scene swallows the first click while its 1.8 s "RUN OVER" impact plays: wait for the buttons to be live.
  const pastImpact = () => expect(page.locator(".go")).toHaveAttribute("data-stage", "play");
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
    g.debugAdvance(1000);
    const first = g.debug().actors[0];
    if (first.state !== "enter" || Math.abs(first.x) < 8) throw Error("Civilian did not enter from an alley");
    let alley = false,
      protectedOfficer = false;
    const run = () => {
      for (let i = 0; i < 500; i++) {
        const d = g.debug();
        if (d.level === 3 && d.actors.some((a) => a.state === "enter" && Math.abs(a.x) > 8)) alley = true;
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
    const rearPosts = new Map(safe.actors.map((a) => [a.id, a.post]));
    const wear = new Set<number>();
    let movedBehindCover = false,
      flankWarning = false,
      hitAroundCover = false,
      relocated = false;
    for (let i = 0; i < 350; i++) {
      const d = g.debug();
      if (d.wearMaterial !== null) wear.add(d.wearMaterial);
      if (new Set(d.actors.map((a) => a.post)).size !== d.actors.length) throw Error("Duplicate police post reservation");
      for (const a of d.actors) {
        if (rearPosts.get(a.id) === a.post) continue;
        if (a.state === "relocate") relocated = true;
        if (a.state === "recover" && a.protected) movedBehindCover = true;
        if (a.state === "warn" && a.depth > -5 && d.warning.includes("flank")) flankWarning = true;
      }
      if (d.actors.some((a) => a.scaleY !== 1)) throw Error("Scaled body during cover");
      if (d.actors.some((a) => a.state === "recover" && a.protected)) protectedOfficer = true;
      if (flankWarning && d.lives < safe.lives && d.durability > 0) hitAroundCover = true;
      if (d.durability === 0) break;
      g.debugAdvance(100);
    }
    const broken = g.debug();
    g.cover(true);
    g.debugAdvance(300);
    if (g.debug().duck > 0.1) throw Error("Destroyed cover still usable");
    g.move(1, true);
    g.debugAdvance(1000);
    g.cover(true);
    g.debugAdvance(400);
    const moved = g.debug();
    g.move(-1);
    g.debugAdvance(400);
    const exposed = g.debug();
    g.cover(false);
    g.debugAdvance(45000);
    return {
      alley,
      protectedOfficer,
      relocated,
      movedBehindCover,
      flankWarning,
      hitAroundCover,
      damageStages: wear.size,
      brokenLayer: broken.wearMaterial,
      safe: safe.lives,
      blocked: broken.blocked,
      durability: broken.durability,
      damaged: broken.lives,
      from: safe.cover,
      to: moved.cover,
      peek: exposed.cover,
      lost: g.debug().lives,
    };
  });
  expect(report).toMatchObject({
    alley: true,
    protectedOfficer: true,
    relocated: true,
    movedBehindCover: true,
    flankWarning: true,
    hitAroundCover: true,
    damageStages: 3,
    brokenLayer: null,
    safe: 3,
    blocked: 4,
    durability: 0,
    damaged: 2,
    peek: "Exposed",
    lost: 0,
  });
  expect(report.from).not.toEqual(report.to);
  await pastImpact();
  await page.getByRole("button", { name: "Play again" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    if (g.debug().wearMaterial !== null) throw Error("Cover damage carried into restart");
    const streets = new Set<number>();
    let travelled = false;
    let chained = false;
    for (let i = 0; i < 2000; i++) {
      const d = g.debug();
      streets.add(d.level);
      if (d.running && d.z < 60 && d.z > 48) travelled = true;
      if (d.phase === "over" || d.level >= 10) break;
      if (!Number.isFinite(d.reserve)) throw Error("Invalid survival ammo");
      if (d.level === 3 && !chained) {
        const attacker = d.targets.find((t) => t.state === "warn");
        if (attacker && d.targets.length >= 2) {
          g.setWeapon("burst");
          g.aimAt(attacker.x, attacker.y);
          g.fire();
          const after = g.debug();
          if (after.warning || after.chains !== 1 || after.hits !== d.hits + 2) throw Error("Chain did not interrupt and bounce");
          chained = true;
          g.debugAdvance(450);
          g.setWeapon("pistol");
        }
      } else {
        const t = d.targets.find((t) => t.state === "warn") || d.targets.sort((a, b) => a.until - b.until)[0];
        if (t) {
          g.aimAt(t.x, t.y);
          if (!d.loaded) g.toggleWeapon();
          else g.fire();
        }
      }
      g.debugAdvance(125);
    }
    const active = g.debug();
    g.debugAdvance(90000);
    return {
      streets: [...streets],
      travelled,
      chained,
      phase: active.phase,
      best: Number(localStorage.getItem("envi9-joker-best")),
      score: g.debug().score,
    };
  });
  expect(result.streets).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(result).toMatchObject({ travelled: true, chained: true, phase: "playing" });
  expect(result.best).toBe(result.score);
  await expect(page.getByRole("heading", { name: "Run over" })).toBeVisible();
  await pastImpact();
  await page.getByRole("button", { name: "Exit to ENVI" }).click();
  await expect(page).toHaveURL("/");
});

test("Long Laugh scopes in slow motion and fires on release or after 3 s; Gag Grenades blow 3 s after landing", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.evaluate(() => {
    window.__jokerGame.setMuted(true);
    window.__jokerGame.setWeapon("sniper");
  });
  await expect(page.locator(".jg-weapon")).toContainText("Long Laugh");
  await expect(page.locator(".jg-weapon")).toContainText("Hold · slow-mo");

  // Held: the game clock crawls (a quarter speed) and the scope shows; nothing fires yet.
  const held = await page.evaluate(async () => {
    const g = window.__jokerGame;
    const start = g.debug();
    g.pressTrigger();
    const wallStart = performance.now();
    await new Promise((r) => setTimeout(r, 1000));
    const mid = g.debug();
    return {
      game: mid.clock - start.clock,
      wall: performance.now() - wallStart,
      scoped: mid.scope,
      lens: !!document.querySelector(".jg-scope"),
      loaded: [start.loaded, mid.loaded],
    };
  });
  expect(held.scoped).toBe(true);
  expect(held.lens).toBe(true);
  expect(held.loaded[1]).toBe(held.loaded[0]);
  expect(held.game).toBeLessThan(held.wall * 0.45);
  // Not released: the shot goes anyway once 3 s (real time) have passed.
  await expect.poll(() => page.evaluate(() => window.__jokerGame.debug().scope), { timeout: 4000 }).toBe(false);
  await expect(page.locator(".jg-scope")).toHaveCount(0);
  expect(await page.evaluate(() => window.__jokerGame.debug().loaded)).toBe(held.loaded[0] - 1);

  // Released early: fires at once.
  const released = await page.evaluate(async () => {
    const g = window.__jokerGame;
    g.debugAdvance(900);
    const before = g.debug().loaded;
    g.pressTrigger();
    await new Promise((r) => setTimeout(r, 300));
    const during = g.debug().loaded;
    g.releaseTrigger();
    return { before, during, after: g.debug().loaded, scope: g.debug().scope };
  });
  expect(released).toEqual({ before: released.before, during: released.before, after: released.before - 1, scope: false });

  // A touch on the street scopes too, and lifting the finger fires.
  const touched = await page.evaluate(async () => {
    const g = window.__jokerGame;
    g.debugAdvance(6000); // the slow-motion focus spent above refills in 6 s of play
    const canvas = document.querySelector("canvas")!;
    const before = g.debug().loaded;
    const at = { pointerId: 41, pointerType: "touch", isPrimary: true, clientX: 200, clientY: 300, bubbles: true, cancelable: true };
    canvas.dispatchEvent(new PointerEvent("pointerdown", at));
    await new Promise((r) => setTimeout(r, 600));
    const scoped = g.debug().scope;
    canvas.dispatchEvent(new PointerEvent("pointerup", at));
    return { scoped, fired: before - g.debug().loaded };
  });
  expect(touched).toEqual({ scoped: true, fired: 1 });

  // Grenade: it flies, lands, waits out its fuse, then blows.
  await page.evaluate(() => window.__jokerGame.setWeapon("grenade"));
  await expect(page.locator(".jg-weapon")).toContainText("Gag Grenade");
  const thrown = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.debugAdvance(900); // the last Long Laugh round's cooldown
    g.aimAt(0.5, 0.5);
    const before = g.debug();
    g.fire();
    g.debugAdvance(700);
    return { spent: before.loaded - g.debug().loaded, shots: g.debug().shots - before.shots };
  });
  expect(thrown).toEqual({ spent: 1, shots: 1 });
  // Record every "KA-BOOM!" the moment React draws it (the burst only stays up briefly).
  await page.evaluate(() => {
    const seen = ((window as unknown as { __booms: number[] }).__booms = []);
    const fx = document.querySelector(".jg-fx")!;
    new MutationObserver(() => {
      if ([...fx.querySelectorAll(".jg-burst")].some((el) => el.textContent === "KA-BOOM!")) seen.push(window.__jokerGame.debug().clock);
    }).observe(fx, { childList: true });
  });
  await page.waitForTimeout(150);
  const booms = () => page.evaluate(() => (window as unknown as { __booms: number[] }).__booms.length);
  expect(await booms()).toBe(0);
  await page.evaluate(() => window.__jokerGame.debugAdvance(3100));
  await expect.poll(booms).toBeGreaterThan(0);
});

test("Touch controls: arrows move between positions, no Fire button or stick", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch layout only");
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  await page.evaluate(() => window.__jokerGame.setMuted(true));
  await expect(page.locator(".jg-fire, .jg-stick")).toHaveCount(0);
  for (const name of ["Move left (hold in cover to peek)", "Move right (hold in cover to peek)", "Toggle cover", "Reload", "Switch weapon"])
    await expect(page.getByRole("button", { name: new RegExp("^" + name.replace(/[()]/g, "\\$&")) })).toBeVisible();
  await page.evaluate(() => window.__jokerGame.debugAdvance(2500));
  const x0 = await page.evaluate(() => window.__jokerGame.debug().x);
  await page.getByRole("button", { name: /^Move right/ }).tap();
  await page.evaluate(() => window.__jokerGame.debugAdvance(1500));
  const x1 = await page.evaluate(() => window.__jokerGame.debug().x);
  expect(x1).toBeGreaterThan(x0 + 0.5);
  await page.getByRole("button", { name: /^Move left/ }).tap();
  await page.evaluate(() => window.__jokerGame.debugAdvance(1500));
  expect(await page.evaluate(() => window.__jokerGame.debug().x)).toBeLessThan(x1 - 0.5);
});

test("Explore ENVI 9 Fest: one highlighted link back to the festival on the title screen, gone during play", async ({ page }) => {
  await page.goto("/mad-shot?jgq=low");
  // The title screen appears once the 3D street has loaded; the placement is CSS, so one load serves every size.
  await expect(page.getByRole("button", { name: "Start game" })).toBeVisible({ timeout: 30_000 });
  for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1366, height: 768 }]) {
    await page.setViewportSize(size);
    const explore = page.getByRole("link", { name: "Explore ENVI 9 Fest" });
    // Exactly one is shown: floating where there is room, inside the playbill on short screens.
    await expect(explore).toHaveCount(1);
    await expect(explore).toBeVisible();
    await expect(explore).toHaveAttribute("href", "/");
    const [link, panel, start] = await Promise.all([explore.boundingBox(), page.locator(".jg-title").boundingBox(), page.getByRole("button", { name: "Start game" }).boundingBox()]);
    const inside = link!.y >= panel!.y && link!.y + link!.height <= panel!.y + panel!.height + 1;
    const clear = link!.y + link!.height <= panel!.y || link!.x + link!.width <= panel!.x;
    expect(inside || clear, JSON.stringify({ size, link, panel })).toBe(true);
    // Start game stays above it and in view.
    expect(start!.y + start!.height).toBeLessThanOrEqual(panel!.y + panel!.height);
  }
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(page.getByRole("link", { name: "Explore ENVI 9 Fest" })).toHaveCount(0);
});

test("A first leg shot wounds instead of dropping a goon: down on one knee, then limping; the next hit counts as usual", async ({ page }) => {
  // A fixed landscape frame, so the goons and their legs are in view on every project.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    g.startRound();
    let first;
    for (let i = 0; i < 300 && !first; i++) {
      first = g.debug().targets.find((x) => x.state === "track");
      if (!first) g.debugAdvance(100);
    }
    if (!first) throw Error("No exposed goon");
    g.aimAt(first.zones.leg.x, first.zones.leg.y);
    g.fire();
    g.debugAdvance(60);
    const wounded = g.debug();
    const limping = wounded.targets.find((t) => t.kind === first.kind && t.wounds.leg);
    // Wait out the knee and the revolver's cock time, then hit the legs again: ordinary damage now.
    g.debugAdvance(1600);
    const again = g.debug().targets.find((t) => t.kind === first.kind && t.wounds.leg);
    if (again) {
      if (!g.debug().loaded) {
        g.reload();
        g.debugAdvance(1500);
      }
      g.aimAt(again.zones.leg.x, again.zones.leg.y);
      g.fire();
      g.debugAdvance(60);
    }
    const after = g.debug();
    return {
      wounded: wounded.wounded,
      hp: limping?.hp ?? 0,
      stillUp: !!again,
      dropped: !after.targets.some((t) => t.kind === first.kind && t.wounds.leg && t.hp > 0),
    };
  });
  expect(result.wounded).toBe(1);
  expect(result.hp).toBeGreaterThanOrEqual(1);
  expect(result.stillUp).toBe(true);
  expect(result.dropped).toBe(true);
});

test("Banners, shutters and the neon sign take hits and break, without costing the combo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  const result = await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    g.startRound();
    g.debugAdvance(300);
    const onScreen = (d: { x: number; y: number }) => d.x > 0.04 && d.x < 0.96 && d.y > 0.02 && d.y < 0.92;
    const broken: string[] = [];
    for (const kind of ["banner", "shutter", "neon"]) {
      for (let k = 0; k < 8; k++) {
        const d = g.debug().decor.find((x) => x.kind === kind && !x.broken && onScreen(x));
        if (!d) break;
        if (!g.debug().loaded) {
          g.reload();
          g.debugAdvance(2000);
        }
        g.aimAt(d.x, Math.max(0.105, d.y));
        g.fire();
        g.debugAdvance(400);
      }
      if (g.debug().decor.some((x) => x.kind === kind && x.broken)) broken.push(kind);
    }
    return { broken, smashed: g.debug().smashed, score: g.debug().score };
  });
  expect(result.broken).toEqual(["banner", "shutter", "neon"]);
  expect(result.smashed).toBeGreaterThanOrEqual(3);
  expect(result.score).toBeGreaterThanOrEqual(150);
});
