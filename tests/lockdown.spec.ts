import { expect, test, type Page } from "@playwright/test";

type Run = { rescued: boolean; waiting: boolean; crouched: boolean; stance: number; lean: number; motion: number; phase: string; time: number; yaw: number; pitch: number; sprint: boolean; kit: string; player: { x: number; z: number }; bat: { x: number; z: number; replansAt: number } };
type Hook = { __lockdown: { run(): Run; settings(): Record<string, unknown> } };
const read = <T>(page: Page, pick: (run: Run) => T) => page.evaluate(`(${pick})(window.__lockdown.run())`) as Promise<T>;

async function play(page: Page) {
  await page.goto("/play.html");
  await page.getByRole("button", { name: /Play game/ }).click();
  await page.waitForFunction(() => (window as unknown as Hook).__lockdown?.run().time > .1, undefined, { timeout: 60_000 });
  // Keep the patrol away, so a slow software renderer cannot end the run mid-test.
  await page.evaluate(() => { const { bat } = (window as unknown as Hook).__lockdown.run(); bat.replansAt = 1e9; });
}
async function walks(page: Page) {
  const before = await read(page, run => run.player);
  await page.keyboard.down("w");
  await expect.poll(async () => {
    const now = await read(page, run => run.player);
    return Math.hypot(now.x - before.x, now.z - before.z);
  }, { timeout: 15_000 }).toBeGreaterThan(.2);
  await page.keyboard.up("w");
}

test.describe("desktop", () => {
  test.use({ viewport: { width: 1280, height: 720 }, isMobile: false, hasTouch: false, deviceScaleFactor: .5 });

  test("game keys keep working after any on-screen button is clicked", async ({ page }) => {
    await play(page);
    for (const name of [/Use Flag gun/, /Interact/, /Floor plan/, /Flashlight/, /game sound/]) {
      await page.getByRole("button", { name }).click({ force: true });
      await page.keyboard.press("r");
    }
    // Focus on nothing at all is the case that used to swallow every key.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await walks(page);
    await page.keyboard.press("m");
    await expect(page.getByLabel("Arkham floor plan")).toBeHidden();
    await page.keyboard.press("p");
    await expect(page.getByRole("heading", { name: "Intermission." })).toBeVisible();
    await page.keyboard.press("p");
    await expect(page.getByRole("heading", { name: "Intermission." })).toBeHidden();
  });

  test("clicking the scene captures the mouse and losing it pauses", async ({ page }) => {
    await play(page);
    await page.mouse.click(640, 300);
    await page.waitForFunction(() => document.pointerLockElement?.tagName === "CANVAS");
    const yaw = await read(page, run => run.yaw);
    await page.mouse.move(700, 300);
    await expect.poll(() => read(page, run => run.yaw)).not.toBe(yaw);
    await page.evaluate(() => document.exitPointerLock());
    await expect(page.getByRole("heading", { name: "Intermission." })).toBeVisible();
  });

  test("dragging looks around when the browser refuses capture", async ({ page }) => {
    await page.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.reject(new Error("refused")); });
    await play(page);
    const yaw = await read(page, run => run.yaw);
    await page.mouse.move(640, 300);
    await page.mouse.down();
    await page.mouse.move(760, 300, { steps: 4 });
    await page.mouse.up();
    expect(await read(page, run => run.yaw)).toBeLessThan(yaw);
    expect(await read(page, run => run.phase)).toBe("playing");
  });

  test("the open map leaves prompts and warnings visible", async ({ page }) => {
    await play(page);
    await page.keyboard.press("m");
    await expect(page.getByLabel("Arkham floor plan")).toBeVisible();
    await page.keyboard.press("q");
    await expect(page.locator(".ld-message")).toBeVisible();
  });

  test("play draws within budget, and nothing is left to build once it starts", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("envi9-lockdown-progress", JSON.stringify({ unlocked: 6, night: 2 })));
    await play(page);
    const result = await page.evaluate(() => {
      type Spot = { x: number; z: number };
      const hook = (window as unknown as { __lockdown: { hold(): void; run(): Run & { yaw: number; harley: Spot }; tour(): Spot[][]; measure(): { calls: number; triangles: number; programs: number } } }).__lockdown;
      hook.hold();
      const run = hook.run(), first = hook.measure().programs;
      let calls = 0, triangles = 0, last = 0;
      for (const point of hook.tour().flat()) for (let turn = 0; turn < 4; turn++) {
        run.yaw = turn * Math.PI / 2;
        Object.assign(run.player, point);
        // Batman and Harley stand right in front of the camera.
        Object.assign(run.bat, { x: point.x - Math.sin(run.yaw) * 2 + .5, z: point.z - Math.cos(run.yaw) * 2 });
        Object.assign(run.harley, { x: point.x - Math.sin(run.yaw) * 2 - .5, z: point.z - Math.cos(run.yaw) * 2 });
        const frame = hook.measure();
        calls = Math.max(calls, frame.calls); triangles = Math.max(triangles, frame.triangles); last = frame.programs;
      }
      return { calls, triangles, added: last - first };
    });
    expect(result.calls).toBeLessThanOrEqual(160);
    expect(result.triangles).toBeLessThanOrEqual(120_000);
    expect(result.added).toBe(0);
  });

  test("winning opens the next night, and progress is still there after a reload", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("envi9-lockdown-best-story", "2619"));
    await page.goto("/play.html");
    await expect(page.getByRole("button", { name: "Night 2, Visiting Hours, locked" })).toBeDisabled();
    await expect(page.getByText("Best before the update 2619")).toBeVisible();
    await play(page);
    await page.evaluate(() => {
      const run = (window as unknown as { __lockdown: { run(): Run & { key: boolean; harley: object; level: { stops: { kind: string; x: number; z: number }[] } } } }).__lockdown.run();
      const { x, z } = run.level.stops.find(stop => stop.kind === "X")!;
      run.key = run.rescued = true;
      Object.assign(run.player, { x, z }); Object.assign(run.harley, { x, z });
    });
    await page.keyboard.press("e");
    await expect(page.getByRole("heading", { name: "Sweet escape." })).toBeVisible();
    await page.getByRole("button", { name: "Play Night 2" }).click();
    await page.waitForFunction(() => (window as unknown as { __lockdown?: { run(): { time: number; level: { night: number } } } }).__lockdown?.run().level.night === 2);
    await page.goto("/play.html");
    await expect(page.getByRole("heading", { name: /Night 2/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Night 3, Evidence Night, locked" })).toBeDisabled();
    await page.getByRole("button", { name: "Night 1, Old Ward" }).click();
    await expect(page.getByText(/· Best \d+/)).toBeVisible();
  });

  test("the full map zooms and moves without turning the player", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("envi9-lockdown-progress", JSON.stringify({ unlocked: 6, night: 6 })));
    await play(page);
    await expect(page.locator(".ld-mini")).toBeVisible();
    await page.keyboard.press("m");
    const map = page.getByLabel("Arkham floor plan").locator("canvas");
    await expect(page.locator(".ld-mini")).toHaveCount(0);
    const zoom = () => map.getAttribute("data-zoom").then(Number);
    expect(await zoom()).toBe(1);
    await page.keyboard.press("+");
    expect(await zoom()).toBeGreaterThan(1.2);
    await page.getByRole("button", { name: "Zoom in" }).click();
    expect(await zoom()).toBeGreaterThan(1.7);
    const picture = () => map.evaluate(node => (node as HTMLCanvasElement).toDataURL().length + (node as HTMLCanvasElement).toDataURL().slice(-4000, -3000));
    const before = await picture(), yaw = await read(page, run => run.yaw);
    await map.focus();
    await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp");
    expect(await picture()).not.toBe(before);
    expect(await read(page, run => run.yaw)).toBe(yaw);
    await page.mouse.wheel(0, -600);
    await expect.poll(zoom).toBeGreaterThan(2.4);
  });

  test("switching tabs pauses the game and stops the timer", async ({ page }) => {
    await play(page);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.getByRole("heading", { name: "Intermission." })).toBeVisible();
    const stopped = await read(page, run => run.time);
    await page.evaluate(() => {
      for (const key of ["hidden", "visibilityState"]) delete (document as unknown as Record<string, unknown>)[key];
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(1200);
    expect(await read(page, run => run.time)).toBe(stopped);
    await page.getByRole("button", { name: "Resume" }).click();
    await expect.poll(() => read(page, run => run.time)).toBeGreaterThan(stopped);
  });

  test("the only network requests are for the page's own files", async ({ page, baseURL }) => {
    const other: string[] = [];
    page.on("request", request => {
      const { origin, protocol, pathname } = new URL(request.url());
      if (["blob:", "data:"].includes(protocol)) return;
      if (request.method() !== "GET" || origin !== new URL(baseURL!).origin || pathname.startsWith("/api")) other.push(`${request.method()} ${request.url()}`);
    });
    await play(page);
    // Being caught is the busiest path: it plays the capture scene and shows the result.
    await page.evaluate(() => {
      const run = (window as unknown as { __lockdown: { run(): Run & { alert: number; mood: string } } }).__lockdown.run();
      Object.assign(run.bat, { x: run.player.x, z: run.player.z - .9, yaw: Math.PI, look: 0 }); run.alert = 1; run.mood = "chase";
    });
    await expect.poll(() => read(page, run => run.phase)).toBe("caught");
    await page.keyboard.press("p");
    await expect(page.getByRole("heading", { name: "Joker busted." })).toBeVisible({ timeout: 20_000 });
    expect(other).toEqual([]);
  });

  test("settings are applied, saved and restored", async ({ page }) => {
    await play(page);
    await page.keyboard.press("p");
    await page.getByText("Settings", { exact: true }).click();
    await page.getByLabel("Invert vertical look").check();
    await page.getByLabel("Left-handed layout").check();
    await page.getByLabel("Field of view").fill("75");
    await page.getByRole("button", { name: "Low", exact: true }).click();
    expect(await page.evaluate(() => (window as unknown as Hook).__lockdown.settings())).toMatchObject({ invert: true, leftHanded: true, fov: 75, quality: "low" });
    await play(page);
    expect(await page.evaluate(() => (window as unknown as Hook).__lockdown.settings())).toMatchObject({ invert: true, leftHanded: true, fov: 75, quality: "low" });
  });

  test("C crouches, sprinting stands up again, and X leans", async ({ page }) => {
    await play(page);
    await page.keyboard.press("c");
    await expect.poll(() => read(page, run => run.stance)).toBe(1);
    await page.keyboard.down("Shift");
    await expect.poll(() => read(page, run => run.crouched)).toBe(false);
    await page.keyboard.up("Shift");
    await page.keyboard.down("x");
    await expect.poll(() => read(page, run => run.lean)).toBeGreaterThan(.1);
    await page.keyboard.up("x");
    await page.evaluate(() => { (window as unknown as Hook).__lockdown.run().rescued = true; });
    await page.keyboard.press("g");
    expect(await read(page, run => run.waiting)).toBe(true);
    await expect(page.getByText("I’ll wait right here")).toBeVisible();
    await expect.poll(() => read(page, run => run.lean)).toBe(0);
  });

  test("a standard gamepad moves, looks, swaps and pauses", async ({ page }) => {
    await page.addInitScript(() => {
      const pad = { connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      Object.assign(window, { pad });
      navigator.getGamepads = () => [pad as unknown as Gamepad];
    });
    await play(page);
    const set = (axes: number[], button = -1) => page.evaluate(([a, b]) => {
      const { pad } = window as unknown as { pad: { axes: number[]; buttons: { pressed: boolean }[] } };
      pad.axes = a as number[];
      pad.buttons.forEach((item, i) => { item.pressed = i === b; });
    }, [axes, button] as const);
    const before = await read(page, run => ({ ...run.player, yaw: run.yaw }));
    await set([0, -1, 0, 0]);
    await expect.poll(() => read(page, run => run.player.z)).toBeLessThan(before.z - .1);
    await set([0, 0, 1, 0]);
    await expect.poll(() => read(page, run => run.yaw)).toBeLessThan(before.yaw - .05);
    await set([0, 0, 0, 0], 3);
    await expect.poll(() => read(page, run => run.kit)).toBe("fog");
    await set([0, 0, 0, 0], 9);
    await expect(page.getByRole("heading", { name: "Intermission." })).toBeVisible();
  });
});

for (const [width, height] of [[844, 390], [390, 844]]) {
  test.describe(`phone ${width}×${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });

    test("controls clear the middle of the screen and each other", async ({ page }) => {
      await play(page);
      // Beside the hall doorway, where the lean button shows too.
      await page.evaluate(() => { const run = (window as unknown as Hook).__lockdown.run(); Object.assign(run.player, { x: 7 * 2.65 + 1.65, z: 12 * 2.65 }); run.yaw = 0; run.rescued = true; });
      await expect(page.locator(".ld-harley")).toBeVisible();
      await expect(page.locator(".ld-peek")).toBeVisible();
      for (const handed of ["", "left"]) {
        const boxes = await page.evaluate(side => {
          document.querySelector(".ld-game")!.setAttribute("data-handed", side);
          return [...document.querySelectorAll(".ld-ui button, .ld-stick")].map(node => {
            const { left, top, right, bottom } = node.getBoundingClientRect();
            return { name: node.className || node.getAttribute("aria-label"), left, top, right, bottom };
          }).filter(box => box.right > box.left);
        }, handed);
        expect(boxes.length).toBeGreaterThan(6);
        const middle = { name: "middle", left: width / 2 - 45, right: width / 2 + 45, top: height / 2 - 45, bottom: height / 2 + 45 };
        for (const a of boxes) {
          expect(a.left >= 0 && a.top >= 0 && a.right <= width && a.bottom <= height, `${a.name} is on screen`).toBe(true);
          for (const b of [middle, ...boxes]) {
            if (a === b) continue;
            const apart = a.right <= b.left + .5 || b.right <= a.left + .5 || a.bottom <= b.top + .5 || b.bottom <= a.top + .5;
            expect(apart, `${a.name} and ${b.name} are apart`).toBe(true);
          }
        }
      }
    });

    test("a full forward push on the stick sprints, a gentle one walks", async ({ page }) => {
      await play(page);
      const box = (await page.locator(".ld-stick").boundingBox())!;
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      const cdp = await page.context().newCDPSession(page);
      const touch = (type: string, dy: number) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchMove", touchPoints: type === "touchEnd" ? [] : [{ x, y: y + dy }] });
      await touch("touchStart", 0);
      await touch("touchMove", -20);
      await expect.poll(() => read(page, run => run.sprint)).toBe(false);
      await touch("touchMove", -60);
      await expect.poll(() => read(page, run => run.sprint)).toBe(true);
      await touch("touchEnd", 0);
      await expect.poll(() => read(page, run => run.sprint)).toBe(false);
    });
  });
}
