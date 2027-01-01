import { expect, test, type CDPSession, type Page } from "@playwright/test";

/**
 * The endless walk: front -> hall -> back door -> courtyard -> far door -> front (docs/scrollContext.md).
 * These run on desktop Chromium, because they read the WebGL canvases and the dev-only window.__loop.
 */
test.describe.configure({ timeout: 90_000 });

type Probe = {
  loop: { phase: string; exit: number; courtyard: number; passage: number; backDoor: number; farDoor: number };
  log: { name: string; at: number }[];
  hall?: { camera: Camera; renderer: { getContext(): WebGL2RenderingContext; info: Info }; frame(): void; lens?: { drawn: number } | null };
  yard?: { camera: Camera; renderer: { getContext(): WebGL2RenderingContext; info: Info }; frame(): void };
};
type Camera = { fov: number; position: { x: number; y: number; z: number; toArray(): number[] }; projectionMatrix: unknown; matrixWorldInverse: unknown };
type Info = { memory: { geometries: number; textures: number }; programs: unknown[] | null };
declare global { interface Window { __loop: Probe; __far?: [number, number, boolean][]; __spy?: () => void } }

/** Floor centre of the back door, and the same point in the courtyard (scene/loopDirector.ts). */
const HALL_DOOR = [-5.85, .12, -101.7], YARD_DOOR = [0, 0, 7.7];

async function open(page: Page, query = "") {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error" && !/Failed to load resource|net::|maps|_vercel/i.test(message.text())) errors.push(message.text()); });
  await page.goto("/" + query, { waitUntil: "domcontentloaded" });
  await page.locator(".multiverse-skip").click({ timeout: 15_000 }).catch(() => {});
  await page.waitForFunction(() => !!window.__loop?.hall && !!document.querySelector(".asylum-canvas-ready") && !document.querySelector(".envi9")!.hasAttribute("inert"), null, { timeout: 45_000 });
  return errors;
}

const frames = (page: Page, count = 3) => page.evaluate(n => new Promise<void>(done => {
  const next = () => (n-- > 0 ? requestAnimationFrame(next) : done());
  next();
}), count);

/** Scroll position for a point of the exit walk: 0 at the end of the hall, 1 in the courtyard. Above 1 counts screens. */
const exitScroll = (page: Page, exit: number) => page.evaluate(e => {
  const top = document.querySelector(".estate-directory")!.getBoundingClientRect().top + scrollY;
  const stage = document.querySelector<HTMLElement>(".asylum-stage")!.offsetHeight, walk = document.querySelector<HTMLElement>(".hall-exit-walk")!.offsetHeight;
  return e <= 1 ? top - stage - (1 - e) * walk : top - stage + (e - 1) * stage;
}, exit);
async function toExit(page: Page, exit: number, wait = 3) {
  const y = await exitScroll(page, exit);
  await page.evaluate(to => scrollTo(0, to), y);
  await frames(page, wait);
}
/** Stands at the Hackathon poster with the courtyard loaded and everything at rest. */
async function toHallEnd(page: Page) {
  await toExit(page, 0);
  await page.waitForFunction(() => !!window.__loop.yard && !!document.querySelector('.estate-world-stage[data-ready="true"]'), null, { timeout: 20_000 });
  await page.waitForTimeout(2500);
}
async function toBottom(page: Page) {
  for (let i = 0; i < 4; i++) { await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500); }
  await page.waitForFunction(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2);
}
/** Waits for the far door walk to start and then finish. */
async function throughFarDoor(page: Page) {
  await page.waitForFunction(() => !!document.querySelector(".estate-passage-canvas"), null, { timeout: 5000 });
  await page.waitForFunction(() => !document.querySelector(".estate-passage-canvas"), null, { timeout: 30_000 });
}
const startWalk = (page: Page) => page.locator(".estate-return button").evaluate((button: HTMLElement) => button.click());

/** Mean brightness (0-255) of parts of the page as the visitor sees it. Boxes are fractions of the viewport. */
async function brightness(page: Page, decoder: Page, boxes: [number, number, number, number][]) {
  const shot = (await page.screenshot({ type: "png" })).toString("base64");
  return decoder.evaluate(async ({ shot, boxes }) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
    const canvas = new OffscreenCanvas(image.width, image.height), ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(image, 0, 0);
    return boxes.map(([x, y, w, h]) => {
      const { data } = ctx.getImageData(Math.round(x * image.width), Math.round(y * image.height), Math.round(w * image.width), Math.round(h * image.height));
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722;
      return sum / (data.length / 4);
    });
  }, { shot, boxes });
}
/** The largest step between neighbours, and where it happened. */
const worst = (values: number[]) => values.slice(1).reduce((max, value, i) => Math.abs(value - values[i]) > max.step ? { step: Math.abs(value - values[i]), at: i } : max, { step: 0, at: 0 });

for (const [from, to] of [[0, 50], [50, 100]]) test(`the doorway and the screen edges never flash, exit ${from} to ${to}%`, async ({ page, context }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await open(page);
  const decoder = await context.newPage();
  await page.bringToFront();
  await toHallEnd(page);
  // The header and the "Exit to events" link are page content, not part of the picture.
  await page.addStyleTag({ content: ".site-header,.hall-exit-walk a,.hall-gallery-frame{visibility:hidden!important}" });
  // A pale playing card that tumbles past the lens by itself is no flash in the walk, but it can change a strip by 2 to 3.
  const cards = await page.evaluate(() => {
    let found = 0;
    (window.__loop.yard as unknown as { scene: { traverse(visit: (object: { name: string; visible: boolean }) => void): void } }).scene.traverse(object => {
      if (object.name === "playing-card") { object.visible = false; found++; }
    });
    return found;
  });
  expect(cards).toBe(6);
  const centre: number[] = [], top: number[] = [], bottom: number[] = [];
  await toExit(page, from / 100, 30);
  for (let step = from; step <= to; step++) {
    await toExit(page, step / 100, 2);
    const [c, t, b] = await brightness(page, decoder, [[.35, .3, .3, .4], [0, 0, 1, .08], [0, .92, 1, .08]]);
    centre.push(c); top.push(t); bottom.push(b);
  }
  console.log("doorway", worst(centre), "top", worst(top), "bottom", worst(bottom), "brightest", Math.max(...centre).toFixed(0));
  expect.soft(worst(centre).step, "centre").toBeLessThanOrEqual(12);
  expect.soft(worst(top).step, "top strip").toBeLessThanOrEqual(6);
  expect.soft(worst(bottom).step, "bottom strip").toBeLessThanOrEqual(6);
});

/** The hall canvas's own pixel in the open part of the doorway, read straight after a draw. */
const doorwayPixel = (page: Page) => page.evaluate(() => {
  const { camera, renderer, frame } = window.__loop.hall!;
  frame();
  // A point on the handle side, which the leaf leaves first and the jamb never hides from this camera.
  const at = (camera.position as unknown as { clone(): { set(x: number, y: number, z: number): { project(c: unknown): { x: number; y: number } } } }).clone().set(-4.95, 2.6, -101.75).project(camera);
  const gl = renderer.getContext(), pixel = new Uint8Array(4);
  const x = Math.min(.98, at.x) * .5 + .5;
  gl.readPixels(Math.round(x * gl.drawingBufferWidth), Math.round((at.y * .5 + .5) * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  return [...pixel];
});

test("the doorway stays a hole in the hall canvas", async ({ page }) => {
  await open(page);
  await toHallEnd(page);
  for (const exit of [.6, .7, .8]) {
    await toExit(page, exit, 6);
    const pixel = await doorwayPixel(page);
    console.log("hole", exit, pixel);
    expect.soft(pixel[3], `alpha at ${exit}`).toBe(0);
  }
});

test("without halos and light shafts the doorway holds no colour at all", async ({ page }) => {
  await open(page, "?arkham=-bloom,-lightShafts");
  await toHallEnd(page);
  for (const exit of [.6, .7, .8]) {
    await toExit(page, exit, 6);
    expect.soft(await doorwayPixel(page), `pixel at ${exit}`).toEqual([0, 0, 0, 0]);
  }
});

test("the lens rests while posters can be read, and again at the front after a lap", async ({ page }) => {
  await open(page, "?quality=high");
  await toHallEnd(page);
  const drawn = () => page.evaluate(() => window.__loop.hall!.lens!.drawn);
  expect(await drawn(), "poster tour").toBe(0);
  await toExit(page, .6, 8);
  expect(await drawn(), "back door").toBeGreaterThan(0);
  await toBottom(page);
  const before = await drawn();
  await page.locator(".estate-return button").evaluate(button => (button as HTMLElement).click());
  await throughFarDoor(page);
  await page.waitForTimeout(600);
  expect(await drawn(), "front").toBe(before);
});

test("both rooms are seen through one lens", async ({ page }) => {
  await open(page);
  await toHallEnd(page);
  for (const exit of [.5, .8, 1]) {
    await toExit(page, exit, 8);
    const { hall, yard, fov } = await page.evaluate(() => ({ hall: window.__loop.hall!.camera.position.toArray(), yard: window.__loop.yard!.camera.position.toArray(), fov: [window.__loop.hall!.camera.fov, window.__loop.yard!.camera.fov] }));
    expect.soft(fov[1], `lens at ${exit}`).toBeCloseTo(fov[0], 1);
    hall.forEach((value, axis) => expect.soft(yard[axis] - YARD_DOOR[axis], `offset ${"xyz"[axis]} at ${exit}`).toBeCloseTo(value - HALL_DOOR[axis], 1));
  }
});

test("the walk carries on through the first screen of the courtyard", async ({ page }) => {
  await open(page);
  await toHallEnd(page);
  await toExit(page, 1, 20);
  let last = await page.evaluate(() => window.__loop.yard!.camera.position.z);
  for (let step = 1; step <= 20; step++) {
    await toExit(page, 1 + step / 20, 12);
    const z = await page.evaluate(() => window.__loop.yard!.camera.position.z);
    expect.soft(z, `step ${step}`).toBeLessThan(last - .01);
    last = z;
  }
});

test("scrolling back retraces the same path", async ({ page }) => {
  await open(page);
  await toHallEnd(page);
  const at = [0, .2, .4, .6, .8, 1], out: number[][] = [], back: number[][] = [];
  const position = () => page.evaluate(() => window.__loop.hall!.camera.position.toArray());
  for (const exit of at) { await toExit(page, exit, 10); out.push(await position()); }
  for (const exit of [...at].reverse()) { await toExit(page, exit, 10); back.unshift(await position()); }
  out.forEach((pose, i) => expect.soft(Math.hypot(...pose.map((value, axis) => value - back[i][axis])), `exit ${at[i]}`).toBeLessThan(.02));
});

for (const room of ["Archive", "Sponsors"]) test(`leaving from the ${room} room keeps to the doorways`, async ({ page }) => {
  await open(page);
  await toHallEnd(page);
  await page.getByRole("button", { name: `${room} room` }).click();
  await page.waitForTimeout(5500);
  const path: number[][] = [];
  for (let step = 0; step <= 50; step++) {
    await toExit(page, step / 50, 2);
    path.push(await page.evaluate(() => window.__loop.hall!.camera.position.toArray()));
  }
  // The hall's side walls stand from 8.1 to 9 m; the room doorways are 4.4 m wide around z = -89. The end wall is at -101.7.
  const inWall = path.filter(([x, , z]) => Math.abs(x) > 7.9 && Math.abs(x) < 12 && Math.abs(z + 89) > 2);
  const inEndWall = path.filter(([x, , z]) => z < -101.2 && Math.abs(x + 5.85) > 1.2);
  const jumps = path.slice(1).map((pose, i) => Math.hypot(...pose.map((value, axis) => value - path[i][axis])));
  console.log(room, "in side wall", inWall, "in end wall", inEndWall, "largest step", Math.max(...jumps).toFixed(2));
  expect.soft(inWall).toEqual([]);
  expect.soft(inEndWall).toEqual([]);
  await expect.soft(page.getByRole("button", { name: "Event hall", includeHidden: true })).toHaveAttribute("aria-pressed", "true");
  // And back again, into the room.
  await toExit(page, 0, 20);
  const end = await page.evaluate(() => window.__loop.hall!.camera.position.toArray());
  expect.soft(Math.hypot(...end.map((value, axis) => value - path[0][axis]))).toBeLessThan(.05);
});

test("the far door waits for a finished front, even on a slow machine", async ({ page }) => {
  await open(page);
  await toBottom(page);
  const session: CDPSession = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.evaluate(() => {
    window.__far = [];
    const look = () => {
      const { loop, hall, log } = window.__loop;
      if (document.querySelector(".estate-passage-canvas")) window.__far!.push([loop.farDoor, hall!.camera.position.z, log.some(entry => entry.name === "front-ready")]);
      requestAnimationFrame(look);
    };
    look();
  });
  await startWalk(page);
  await throughFarDoor(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const seen = (await page.evaluate(() => window.__far!)).filter(([door]) => door > .02);
  console.log("hall camera z when the far door first opened", seen[0]?.[1].toFixed(1));
  expect(seen.length).toBeGreaterThan(0);
  expect.soft(seen.every(([, , ready]) => ready), "front ready before the door").toBe(true);
  expect.soft(Math.max(...seen.map(([, z]) => Math.abs(z - 63))), "front camera at home").toBeLessThan(.05);
});

test("nothing moves the page during the far door walk", async ({ page }) => {
  await open(page);
  await toBottom(page);
  await page.mouse.move(600, 400);
  await startWalk(page);
  await page.waitForFunction(() => !!document.querySelector(".estate-passage-canvas") && scrollY < 5, null, { timeout: 20_000 });
  const moved: number[] = [];
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 400);
    await page.keyboard.press(["PageDown", "End", "Space", "ArrowDown", "PageDown"][i]);
    await page.evaluate(() => scrollTo(0, 900));
    await frames(page, 3);
    if (await page.evaluate(() => !document.querySelector(".estate-passage-canvas"))) break;
    moved.push(await page.evaluate(() => scrollY));
  }
  console.log("scroll positions during the walk", moved);
  expect(Math.max(...moved)).toBeLessThan(5);
  await page.waitForFunction(() => !document.querySelector(".estate-passage-canvas"), null, { timeout: 20_000 });
  await page.waitForTimeout(400);
  expect.soft(await page.evaluate(() => scrollY), "no leftover speed").toBeLessThan(5);
  // And scrolling works again afterwards.
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
});

test("only a second, deliberate gesture at the bottom starts the walk", async ({ page }) => {
  await open(page);
  await toBottom(page);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight - innerHeight - 900));
  await page.waitForTimeout(800);
  await page.mouse.move(600, 400);
  const walking = () => page.evaluate(() => !!document.querySelector(".estate-passage-canvas"));
  // One long trackpad gesture, momentum included, that runs into the bottom.
  for (let i = 0; i < 70; i++) { await page.mouse.wheel(0, Math.max(4, 60 - i)); await page.waitForTimeout(25); }
  expect(await walking(), "one gesture").toBe(false);
  expect(await page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2)).toBe(true);
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, 30);
  await page.waitForTimeout(300);
  expect(await walking(), "a nudge").toBe(false);
  await page.waitForTimeout(900);
  for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(40); }
  await page.waitForFunction(() => !!document.querySelector(".estate-passage-canvas"), null, { timeout: 3000 });
});

test("later laps start at the courtyard entrance, leave no link lit and leak nothing", async ({ page }) => {
  const errors = await open(page);
  const counts: number[][] = [];
  for (let lap = 1; lap <= 3; lap++) {
    // Later laps arrive in one jump: a courtyard that still has to slide home would be caught halfway.
    if (lap === 1) await toHallEnd(page);
    await toExit(page, 1, 4);
    const z = await page.evaluate(() => window.__loop.yard!.camera.position.z);
    console.log(`lap ${lap}: courtyard camera enters at z`, z.toFixed(1));
    expect.soft(z, `entrance on lap ${lap}`).toBeGreaterThan(4);
    await toBottom(page);
    await startWalk(page);
    await throughFarDoor(page);
    await page.waitForTimeout(600);
    expect.soft(await page.locator('.site-header [aria-current="location"]').count(), `lit links after lap ${lap}`).toBe(0);
    counts.push(await page.evaluate(() => [window.__loop.hall!, window.__loop.yard!].flatMap(({ renderer: { info } }) => [info.memory.geometries, info.memory.textures, info.programs?.length ?? 0])));
  }
  console.log("geometries, textures, programs per renderer", counts);
  expect.soft(counts[2], "no growth after lap 1").toEqual(counts[0]);
  expect.soft(errors).toEqual([]);
});

/** The walk is over, the header is back, and the page scrolls. */
async function usable(page: Page, when: string) {
  await page.waitForFunction(() => !document.querySelector(".estate-passage-canvas"), null, { timeout: 20_000 });
  await expect(page.locator(".site-header"), when).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY), { message: when }).toBeLessThan(5);
  await page.mouse.move(500, 300);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => scrollY), { message: `${when}: scrolls again` }).toBeGreaterThan(100);
  // Smooth scrolling has to come to rest first, or it would override the next jump.
  await page.waitForFunction(() => !document.documentElement.classList.contains("lenis-scrolling"));
  await page.waitForTimeout(300);
}

test("resizing during either door walk ends in a usable page", async ({ page }) => {
  await open(page);
  await toBottom(page);
  await startWalk(page);
  await page.waitForTimeout(900);
  await page.setViewportSize({ width: 1000, height: 640 });
  await usable(page, "resize");
  await toExit(page, .7, 6);
  await page.setViewportSize({ width: 1200, height: 700 });
  await toExit(page, .7, 10);
  expect((await doorwayPixel(page))[3], "doorway after a resize").toBe(0);
});

for (const world of ["yard", "hall"] as const) test(`losing the ${world}'s graphics context during the walk ends in a usable page`, async ({ page }) => {
  await open(page);
  await toBottom(page);
  await startWalk(page);
  await page.waitForTimeout(700);
  await page.evaluate(name => {
    const lose = window.__loop[name]!.renderer.getContext().getExtension("WEBGL_lose_context")!;
    lose.loseContext();
    setTimeout(() => lose.restoreContext(), 1500);
  }, world);
  await usable(page, `${world} context lost`);
  // Both worlds are back for the next lap.
  await toExit(page, .7, 20);
  await expect.poll(async () => (await doorwayPixel(page))[3], { message: "doorway after the context came back" }).toBe(0);
  await expect.poll(() => page.locator('.estate-world-stage[data-ready="true"]').count()).toBe(1);
});

test("a hidden tab pauses the walk instead of skipping it", async ({ page }) => {
  await open(page);
  await toBottom(page);
  await startWalk(page);
  await page.waitForFunction(() => window.__loop.loop.passage > .1, null, { timeout: 20_000 });
  // Chromium keeps drawing headless background tabs, so stall the page instead: to the walk a stall and a pause look alike.
  const [before, after] = await page.evaluate(async () => {
    const before = window.__loop.loop.passage, until = performance.now() + 1500;
    while (performance.now() < until) { /* busy */ }
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    return [before, window.__loop.loop.passage];
  });
  console.log("walk before and after a 1.5 s stall", before.toFixed(2), after.toFixed(2));
  expect(after - before).toBeLessThan(.15);
  await throughFarDoorEnd(page);
});
async function throughFarDoorEnd(page: Page) {
  await page.waitForFunction(() => !document.querySelector(".estate-passage-canvas"), null, { timeout: 20_000 });
  await expect(page.locator(".site-header")).toBeVisible();
}
