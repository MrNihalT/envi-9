/* global console, performance, process, window */
/**
 * Lockdown benchmark (development only). Walks a scripted route through each night and records draw calls,
 * triangles, shader programs, and logic and render time, with Batman close by for the busiest view.
 *
 *   npm run bench:lockdown -- [--out file.json] [--nights 1,6] [--devices desktop,phone]
 *
 * CHROMIUM_PATH picks a browser binary. With software rendering only calls, triangles, programs and logic time mean
 * anything; render time then measures the processor.
 */
import fs from "node:fs";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const arg = (name, fallback) => {
  const i = process.argv.indexOf("--" + name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const DEVICES = {
  desktop: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: .2 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: .2, isMobile: true, hasTouch: true },
};
const nights = arg("nights", "1,2,6").split(",").map(Number);
const devices = arg("devices", "desktop,phone").split(",");
const server = await createServer({ server: { host: "127.0.0.1", port: Number(arg("port", 4195)), hmr: false }, logLevel: "error" });
await server.listen();
const url = `http://127.0.0.1:${server.config.server.port}/play.html`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

async function measure(device, night) {
  const page = await browser.newPage(DEVICES[device]);
  await page.addInitScript(level => {
    const { localStorage } = window;
    try { localStorage.setItem("envi9-lockdown-progress", JSON.stringify({ unlocked: 6, night: level })); localStorage.setItem("envi9-lockdown-muted", "1"); } catch { /* Defaults apply. */ }
  }, night);
  await page.goto(url);
  await page.getByRole("button", { name: /^Play/ }).last().click();
  await page.waitForFunction(() => window.__lockdown?.run().time > .05, null, { timeout: 60_000 });
  const row = await page.evaluate(() => {
    const hook = window.__lockdown;
    hook.hold();
    const run = hook.run();
    const calls = [], triangles = [], render = [];
    const programs = hook.measure().programs;
    let logic = 0, steps = 0, busiest = null;
    for (const goal of hook.tour()) {
      for (const point of goal) {
        const { player } = run;
        const start = { ...player };
        const length = Math.hypot(point.x - start.x, point.z - start.z);
        const yaw = Math.atan2(start.x - point.x, start.z - point.z);
        for (let d = 0; d < length; d += 1.6) {
          Object.assign(player, { x: start.x + (point.x - start.x) * d / length, z: start.z + (point.z - start.z) * d / length });
          run.yaw = yaw;
          const began = performance.now();
          for (let i = 0; i < 12; i++) hook.step();
          logic += performance.now() - began; steps += 12;
          // The escort and the patrol are both in view, a few metres ahead when the hall allows it.
          for (const [actor, ahead, side] of [[run.bat, 4, .5], [run.harley, 2.6, -.6]]) {
            const x = player.x - Math.sin(yaw) * ahead + Math.cos(yaw) * side, z = player.z - Math.cos(yaw) * ahead - Math.sin(yaw) * side;
            if (hook.open(player, { x, z })) Object.assign(actor, { x, z });
          }
          const frame = hook.measure();
          calls.push(frame.calls); triangles.push(frame.triangles); render.push(frame.ms);
          if (!busiest || frame.calls > busiest.calls) busiest = { ...frame, x: +player.x.toFixed(1), z: +player.z.toFixed(1), yaw: +yaw.toFixed(2) };
        }
      }
    }
    const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
    return {
      frames: calls.length, calls: Math.round(mean(calls)), callsMax: Math.max(...calls),
      triangles: Math.round(mean(triangles)), trianglesMax: Math.max(...triangles),
      programsAtStart: programs, programsAtEnd: hook.measure().programs,
      logicMs: +(logic / steps).toFixed(4), renderMs: +mean(render).toFixed(1), busiest,
    };
  });
  await page.close();
  return { device, night, ...row };
}

const jobs = devices.flatMap(device => nights.map(night => [device, night]));
const results = [];
while (jobs.length) results.push(...await Promise.all(jobs.splice(0, 3).map(job => measure(...job))));
await browser.close();
await server.close();
console.table(results.map(({ busiest, ...row }) => ({ ...row, at: `${busiest.x}, ${busiest.z}` })));
if (arg("out")) fs.writeFileSync(arg("out"), JSON.stringify(results, null, 1));
