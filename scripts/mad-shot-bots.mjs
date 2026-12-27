/* global console, process, window */
/**
 * Mad Shot bots (development only). Three seeded players of different skill each play many whole rounds without
 * drawing, and the script reports how far they got and what stopped them. Change a number in config.ts, run it again.
 *
 *   npm run bots:mad-shot -- [--runs 200] [--profiles novice,average,expert] [--out file.json] [--weapon pistol]
 *
 * `marksman` hits about 60% of the time and can't be hurt: it shows how long the ammunition lasts.
 * CHROMIUM_PATH picks a browser binary.
 */
import fs from "node:fs";
import os from "node:os";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const arg = (name, fallback) => {
  const i = process.argv.indexOf("--" + name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const runs = Number(arg("runs", 200));
const maxMinutes = 30;

/**
 * `react`: ms from a "!" to doing something about it; `notice`: how often it is noticed at all. `acquire`: ms to swing
 * onto a new target; `cadence`: ms between shots. `error`: spread of the aim at the target, in units (an enemy's upper
 * body is 0.82 wide). `ducks`: shoots from behind cover instead of standing. `picks`: chooses a gun for each target.
 */
const PROFILES = {
  novice: { react: 650, notice: 0.62, acquire: 820, cadence: 560, error: 1.05, ducks: 0.25, picks: 0.15, topUp: 0 },
  average: { react: 450, notice: 0.86, acquire: 560, cadence: 400, error: 0.66, ducks: 0.6, picks: 0.5, topUp: 0.35 },
  expert: { react: 290, notice: 0.97, acquire: 330, cadence: 300, error: 0.42, ducks: 0.95, picks: 0.95, topUp: 0.6 },
  marksman: { react: 430, notice: 0.9, acquire: 520, cadence: 380, error: 0.85, ducks: 0.6, picks: 0.5, topUp: 0.35, immortal: true },
};

/** Runs in the page: plays `count` rounds with one profile. */
function playRounds({ profile: p, first, count, maxSteps, only }) {
  const game = window.__jokerGame;
  game.setMuted(true);
  const guns = ["pistol", "shotgun", "burst", "sniper", "grenade"];
  const rounds = [];
  for (let seed = first; seed < first + count; seed++) {
    let a = (seed * 7919 + 17) >>> 0;
    const random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const vary = (ms) => ms * (0.7 + 0.6 * random());
    const has = (g, key) => g.arsenal.rack[key].loaded + g.arsenal.rack[key].reserve > 0;
    const seen = new Map();
    let target = null, readyAt = 0, nextShot = 0, dangerUntil = 0, dodgeAt = 0, street = -1, styleAt = 0, ducks = false, wants = "pistol";
    const reserves = [];
    const think = (g, push) => {
      const now = g.clock;
      if (p.immortal) g.lives = 3;
      if (!g.active) return;
      if (street !== g.index) {
        street = g.index;
        reserves[street] = guns.map((key) => g.arsenal.rack[key].reserve);
        target = null;
        seen.clear();
        dangerUntil = dodgeAt = 0;
      }
      if (now > styleAt) {
        styleAt = now + 5000;
        ducks = random() < p.ducks;
      }
      /* Danger first. */
      let rear = false, flank = false;
      for (const e of g.enemies) {
        const attacking = e.state === "warn" || e.state === "salvo";
        if (!attacking) {
          seen.delete(e);
          continue;
        }
        if (!seen.has(e)) seen.set(e, random() < p.notice ? now + vary(p.react) : Infinity);
        if (now < seen.get(e)) continue;
        dangerUntil = now + 700;
        if (Math.abs(e.lane) === 2) {
          flank = true;
          // Move as the gun goes off: a bolt flies to where he was.
          if (e.state === "warn" && !dodgeAt) dodgeAt = Math.max(now, e.until - 60 + vary(p.react * 0.25));
        } else rear = true;
      }
      const inDanger = now < dangerUntil;
      if (dodgeAt && now >= dodgeAt) {
        const lanes = [-1, 0, 1].filter((lane) => Math.abs(lane - g.lane) === 1);
        const lane = lanes.sort((one, two) => g.street.cover[two + 1].hp - g.street.cover[one + 1].hp)[0];
        push("move", lane - g.lane, true);
        dodgeAt = 0;
      } else if (!flank && dodgeAt && now > dodgeAt + 500) dodgeAt = 0;
      if (!g.shelter.hp && !g.arsenal.queued && Math.abs(g.x - g.lane * 4.6) < 0.1) {
        const lane = [-1, 0, 1].sort((one, two) => g.street.cover[two + 1].hp - g.street.cover[one + 1].hp)[0];
        if (g.street.cover[lane + 1].hp) push("move", Math.sign(lane - g.lane) || 1, true);
      }
      if ((inDanger && (rear || !flank)) || ducks) {
        if (!g.hiding && g.shelter.hp) push("cover", true);
      } else if (g.hiding) push("cover", false);

      /* Then the guns. */
      const { arsenal } = g;
      if (arsenal.queued || g.scoped) return;
      const open = g.targetable();
      if (!target || !open.includes(target)) {
        // Whoever is about to shoot comes first.
        target = open.find((e) => e.state === "warn") ?? open[0] ?? null;
        if (target) {
          readyAt = now + vary(p.acquire);
          const kind = target.rig.kind;
          wants =
            random() < p.picks
              ? kind === "elite" || kind === "shield" ? "sniper" : kind === "heavy" ? "shotgun" : open.length > 1 ? "burst" : "pistol"
              : random() < 0.7 ? "pistol" : guns[Math.floor(random() * 5)];
        }
      }
      if (only) wants = only;
      const gun = has(g, wants) ? wants : only && has(g, only) ? only : guns.find((key) => has(g, key));
      if (gun && gun !== g.weapon && !arsenal.reloadAt) push("weapon", gun);
      const { ammo, spec } = arsenal;
      if (!arsenal.reloadAt && ammo.reserve && (!ammo.loaded || (!open.length && ammo.loaded < spec.capacity * p.topUp))) push("reload");
      if (!target || now < readyAt || now < nextShot || !ammo.loaded || arsenal.reloadAt || now < arsenal.ready) return;
      if (inDanger && !(target.state === "warn" && target.until - now > 260)) return;
      const at = target.rig.hitbox.getWorldPosition(g.aimPoint.clone());
      // Good players go for the head above a riot shield.
      if (target.rig.kind === "shield" && random() < p.picks) at.y += 0.36;
      at.x += normal() * p.error;
      at.y += normal() * p.error * (target.rig.kind === "shield" ? 0.6 : 1);
      const spot = g.toScreen(at);
      push("aim", Math.min(0.97, Math.max(0.03, spot.x / g.size.w)), Math.min(0.93, Math.max(0.1, spot.y / g.size.h)));
      push("press");
      push("release");
      nextShot = now + vary(Math.max(p.cadence, spec.delay));
    };
    const r = game.debugPlay(seed, think, maxSteps);
    rounds.push({ ...r, rack: guns.map((key) => r.rack[key].loaded + r.rack[key].reserve), reserves });
  }
  return rounds;
}

process.env.VITE_SCOREBOARD_API_BASE = "http://127.0.0.1:9";
const server = await createServer({ server: { host: "127.0.0.1", port: Number(arg("port", 4191)) }, logLevel: "silent" });
await server.listen();
const url = `http://127.0.0.1:${server.config.server.port}/mad-shot?jgq=low`;
const workers = Math.max(1, Math.min(Number(arg("workers", 8)), os.cpus().length));
const jobs = [];
const chunk = 10;
for (const name of arg("profiles", "novice,average,expert,marksman").split(","))
  for (let first = 1; first <= runs; first += chunk) jobs.push({ name, first, count: Math.min(chunk, runs - first + 1) });
const rounds = Object.fromEntries(jobs.map((job) => [job.name, []]));
await Promise.all(
  Array.from({ length: workers }, async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.1 });
    page.setDefaultTimeout(0);
    await page.goto(url, { waitUntil: "load" });
    await page.getByRole("button", { name: "Start game" }).waitFor();
    // Nothing is drawn: only the simulation runs.
    await page.evaluate(() => (window.requestAnimationFrame = () => 0));
    await page.getByRole("button", { name: "Start game" }).click();
    for (let job = jobs.shift(); job; job = jobs.shift())
      rounds[job.name].push(
        ...(await page.evaluate(playRounds, {
          profile: PROFILES[job.name],
          first: job.first,
          count: job.count,
          maxSteps: maxMinutes * 3600,
          only: arg("weapon", ""),
        })),
      );
    await browser.close();
  }),
);
await server.close();

const at = (list, share) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * share))];
const summary = Object.entries(rounds).map(([name, list]) => {
  const fates = {};
  for (const r of list) fates[r.fate || "still playing"] = (fates[r.fate || "still playing"] ?? 0) + 1;
  const waves = list.map((r) => r.wave);
  return {
    profile: name,
    runs: list.length,
    wave: at(waves, 0.5),
    middleHalf: `${at(waves, 0.25)}-${at(waves, 0.75)}`,
    most: Math.max(...waves),
    seconds: Math.round(at(list.map((r) => r.clock), 0.5) / 1000),
    score: at(list.map((r) => r.score), 0.5),
    accuracy: Math.round((100 * list.reduce((n, r) => n + r.landed, 0)) / list.reduce((n, r) => n + r.shots, 0)),
    /** Rounds left for each gun at the end: revolver, shotgun, burst, sniper, grenade. */
    ammo: [0, 1, 2, 3, 4].map((i) => at(list.map((r) => r.rack[i]), 0.5)).join("/"),
    dryBefore10: list.filter((r) => r.fate === "out of ammunition" && r.wave < 10).length,
    fates: Object.fromEntries(Object.entries(fates).sort((a, b) => b[1] - a[1])),
  };
});
console.table(summary.map((row) => ({ ...row, fates: undefined })));
for (const { profile, fates } of summary) console.log(profile, JSON.stringify(fates));
if (arg("out")) fs.writeFileSync(arg("out"), JSON.stringify(summary, null, 1) + "\n");
process.exit(0);
