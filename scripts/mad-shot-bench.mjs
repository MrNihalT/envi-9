/* global console, performance, process, window */
/**
 * Mad Shot benchmark (development only). Plays the same scripted player on waves 1, 3, 4, 6 and 12 in each quality
 * tier and records draw calls, triangles, shader programs, and logic and render time.
 *
 *   npm run bench:mad-shot -- [--out file.json] [--compare file.json] [--tiers high,medium,low]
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
const WAVES = [1, 3, 4, 6, 12];
const tiers = arg("tiers", "high,medium,low").split(",");
process.env.VITE_SCOREBOARD_API_BASE = "http://127.0.0.1:9";
const server = await createServer({ server: { host: "127.0.0.1", port: 4190 }, logLevel: "error" });
await server.listen();
const url = `http://127.0.0.1:${server.config.server.port}/mad-shot`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

async function measure(tier) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    // Draw calls, triangles and programs do not depend on resolution; few pixels keep software rendering quick.
    deviceScaleFactor: 0.25,
  });
  await page.goto(`${url}?jgq=${tier}`);
  await page.getByRole("button", { name: "Start game" }).waitFor({ timeout: 60_000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Start game" }).click();
  const rows = [];
  const atStart = await page.evaluate(() => window.__jokerGame.debugFrame().programs);
  for (const wave of WAVES) {
    rows.push(
      await page.evaluate((level) => {
        const g = window.__jokerGame;
        g.setMuted(true);
        g.debugWave(level);
        const calls = [], triangles = [], render = [];
        let programs = 0, logic = 0, steps = 0, parts = {};
        // Officers are left alone until they raise a gun, so the street stays as busy as it gets.
        for (let i = 0; i < 48; i++) {
          const start = performance.now();
          for (let k = 0; k < 16; k++) g.debugAdvance(1000 / 60);
          logic += performance.now() - start;
          steps += 16;
          const d = g.debug();
          if (d.phase !== "playing" || d.level !== level) break;
          const threat = d.targets.find((t) => t.state === "warn");
          if (threat) {
            g.aimAt(threat.zones.head.x, threat.zones.head.y);
            if (d.loaded) g.fire();
            else g.reload();
          }
          const frame = g.debugFrame();
          if (!calls.length || frame.calls > Math.max(...calls)) parts = frame.parts;
          calls.push(frame.calls);
          triangles.push(frame.triangles);
          render.push(frame.ms);
          programs = frame.programs;
        }
        const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
        return {
          wave: level,
          calls: { min: Math.min(...calls), mean: Math.round(mean(calls)), max: Math.max(...calls) },
          triangles: Math.round(mean(triangles)),
          programs,
          logicMs: +(logic / steps).toFixed(3),
          renderMs: +mean(render).toFixed(1),
          parts,
        };
      }, wave),
    );
  }
  await page.close();
  return { tier, programsAtStart: atStart, rows };
}

const results = await Promise.all(tiers.map(measure));
await browser.close();
await server.close();
const previous = arg("compare") ? JSON.parse(fs.readFileSync(arg("compare"), "utf8")) : null;
for (const { tier, programsAtStart, rows } of results) {
  console.log(`\n${tier} (${programsAtStart} shader programs when play starts)`);
  console.table(
    Object.fromEntries(
      rows.map((r) => {
        const before = previous?.find((p) => p.tier === tier)?.rows.find((p) => p.wave === r.wave);
        return ["wave " + r.wave, {
          calls: `${r.calls.min}-${r.calls.max}`,
          ...(before ? { before: `${before.calls.min}-${before.calls.max}` } : {}),
          triangles: r.triangles, programs: r.programs, "logic ms": r.logicMs, "render ms": r.renderMs,
        }];
      }),
    ),
  );
}
console.log("\nBusiest wave 6 frame, meshes by part:", Object.fromEntries(results.map((r) => [r.tier, r.rows.find((x) => x.wave === 6)?.parts])));
if (arg("out")) fs.writeFileSync(arg("out"), JSON.stringify(results, null, 1));
