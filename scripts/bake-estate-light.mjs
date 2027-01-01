/* global atob, btoa, Buffer, console, ImageData, OffscreenCanvas, URL */
// Bakes the courtyard's fixed light into small pictures: `node scripts/bake-estate-light.mjs`. Run it again after any change
// in src/envi9/scene/estateLayout.ts. Every picture holds three grey fields next to each other: lantern light with one bounce
// (square root, scaled by BAKED_LIGHT); how much of the moon a point sees past walls, pillars, arches, the far building and
// through the open windows; and how open it is to the sky's soft light. Side by side because WebP smears colour channels.
// Also draws the thin cloud layer that drifts over the front's sunset.
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { ARCH, BAKED_LIGHT, LANTERN, MOON, OPEN_BAYS, PILLARS, WINDOW, YARD, pillarZ } from "../src/envi9/scene/estateLayout.ts";

const OUT = new URL("../public/envi9/images/scene/estate/", import.meta.url);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let seed = 7717;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

const pillars = Array.from({ length: PILLARS.count }, (_, i) => pillarZ(i)).flatMap(z => [-1, 1].map(side => ({ side, x: side * PILLARS.x, z })));
const lanterns = pillars.map(({ side, z }) => [side * LANTERN.x, LANTERN.y, z]);
const moon = (() => { const l = Math.hypot(...MOON); return MOON.map(v => v / l); })();

/** Does the line from `p` along `d` (up to `reach`) pass through a box? */
function hitsBox(p, d, reach, x0, x1, y0, y1, z0, z1) {
  let near = .02, far = reach;
  for (const [o, v, a, b] of [[p[0], d[0], x0, x1], [p[1], d[1], y0, y1], [p[2], d[2], z0, z1]]) {
    if (Math.abs(v) < 1e-9) { if (o < a || o > b) return false; continue; }
    const t0 = (a - o) / v, t1 = (b - o) / v;
    near = Math.max(near, Math.min(t0, t1)); far = Math.min(far, Math.max(t0, t1));
    if (near > far) return false;
  }
  return true;
}
const behindPillar = (p, d, reach, only) => pillars.some(pillar => only(pillar) && hitsBox(p, d, reach, pillar.x - PILLARS.width / 2, pillar.x + PILLARS.width / 2, 0, PILLARS.height, pillar.z - PILLARS.depth / 2, pillar.z + PILLARS.depth / 2));

/** Unscaled light of all lanterns at a point: brightness 1 each, falling with the square of the distance. */
function lanternLight(p, n) {
  let sum = 0;
  for (const lantern of lanterns) {
    const to = lantern.map((v, i) => v - p[i]), distance = Math.hypot(...to);
    if (distance > 14) continue;
    const facing = (to[0] * n[0] + to[1] * n[1] + to[2] * n[2]) / distance;
    if (facing <= 0) continue;
    // Three heights of the flame, each moved a little, give the pillars soft shadows.
    let open = 0;
    for (const lift of [-.25, 0, .25]) {
      const aim = [to[0] + (random() - .5) * .3, to[1] + lift, to[2] + (random() - .5) * .3], length = Math.hypot(...aim), d = aim.map(v => v / length);
      if (!behindPillar(p, d, length - .2, pillar => Math.sign(pillar.x) === Math.sign(lantern[0]) && Math.abs(pillar.z - p[2]) < 12)) open++;
    }
    sum += facing * open / 3 / Math.max(distance * distance, .5) * (1 - smooth(distance, 9, 14));
  }
  return sum;
}

/** Tracery of an open window: a pointed arch with two mullions and two cross bars. `s` runs along the wall, `h` up, both from the sill's middle. */
function throughWindow(s, h) {
  const half = WINDOW.width / 2 - .12, side = Math.abs(s), top = WINDOW.height - 1.7;
  if (h < .1 || side > half) return false;
  if (h > top && side / half > 1 - ((h - top) / 1.6) ** 1.6) return false;
  return Math.abs(Math.abs(s) - half / 3) > .065 && Math.abs(h - 1.5) > .07 && Math.abs(h - 3) > .07;
}
function seesMoon(p, windowsOnly) {
  const d = moon.map(v => v + (random() - .5) * .024);
  // The right wall stands between most of the floor and the moon.
  const reach = (YARD.wallX - p[0]) / d[0];
  if (reach > .05) {
    const h = p[1] + d[1] * reach, z = p[2] + d[2] * reach;
    if (h < YARD.wallHeight && z < YARD.wallNear && z > YARD.wallFar) {
      const bay = OPEN_BAYS.find(index => Math.abs(z - (pillarZ(index) - PILLARS.step / 2)) < WINDOW.width / 2);
      if (bay === undefined || !throughWindow(z - (pillarZ(bay) - PILLARS.step / 2), h - WINDOW.bottom)) return 0;
    } else if (windowsOnly) return 0;
  }
  if (behindPillar(p, d, 30, pillar => pillar.z < p[2] + 1 && pillar.z > p[2] - 16)) return 0;
  for (let i = 0; i < PILLARS.count; i++) {
    const t = (pillarZ(i) - p[2]) / d[2];
    if (t < .05) continue;
    const x = p[0] + d[0] * t, y = p[1] + d[1] * t;
    for (let k = 1; k < ARCH.length; k++) {
      const [ax, ay] = ARCH[k - 1], [bx, by] = ARCH[k], l2 = (bx - ax) ** 2 + (by - ay) ** 2, along = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2);
      if (Math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay)) < .38) return 0;
    }
  }
  if (p[2] < YARD.endZ + 3) return 0;
  const t = (YARD.endZ + 3 - p[2]) / d[2];
  if (t > .05) {
    const x = Math.abs(p[0] + d[0] * t), y = p[1] + d[1] * t;
    if (x < 12 && y < (x < 2.8 ? 27 : x > 7.3 && x < 11.7 ? 22 : 14)) return 0;
  }
  return 1;
}
const MOON_RAYS = 12;
const moonSeen = p => { let sum = 0; for (let i = 0; i < MOON_RAYS; i++) sum += seesMoon(p); return sum / MOON_RAYS; };

/** 1 in the open, falling to .5 where surfaces meet, over 1.2 m. */
const corner = distance => 1 - .5 * (1 - smooth(distance, 0, 1.2)) ** 1.5;
function floorOpen(x, z) {
  let open = corner(YARD.wallX - .1 - Math.abs(x));
  for (const pillar of pillars) {
    if (Math.abs(pillar.z - z) > 3) continue;
    open *= corner(Math.hypot(Math.max(0, Math.abs(x - pillar.x) - PILLARS.baseWidth / 2), Math.max(0, Math.abs(z - pillar.z) - PILLARS.baseDepth / 2)));
  }
  if (z > YARD.frontZ - 4) open *= Math.abs(x) > 1.4 ? corner(z - YARD.frontZ) : 1;
  return open;
}
function wallOpen(y, z) {
  let open = corner(y) * corner(YARD.wallHeight - y + .35);
  for (const pillar of pillars) if (pillar.side > 0) open *= 1 - .28 * (1 - smooth(Math.abs(z - pillar.z), .4, 1.5)) * smooth(7, y, 7.6);
  return open;
}

function blur(field, width, height, rx, ry) {
  const pass = (from, step, count, lines, stride, radius) => {
    const to = new Float32Array(from.length);
    for (let line = 0; line < lines; line++) for (let i = 0; i < count; i++) {
      let sum = 0, weight = 0;
      for (let k = -radius; k <= radius; k += Math.max(1, radius >> 3)) { const at = i + k; if (at < 0 || at >= count) continue; const w = Math.exp(-2 * (k / radius) ** 2); sum += from[line * stride + at * step] * w; weight += w; }
      to[line * stride + i * step] = sum / weight;
    }
    return to;
  };
  return pass(pass(field, 1, width, height, width, rx), width, height, width, 1, ry);
}

console.time("bake");
const pictures = {};
function bake(name, width, height, point, normal, open, bounceFrom) {
  const direct = new Float32Array(width * height), seen = new Float32Array(width * height), around = new Float32Array(width * height);
  for (let row = 0; row < height; row++) for (let column = 0; column < width; column++) {
    const p = point((column + .5) / width, (row + .5) / height), i = row * width + column;
    direct[i] = lanternLight(p, normal); seen[i] = moonSeen(p); around[i] = open(p);
  }
  const soft = blur(direct, width, height, Math.round(width * .1), Math.round(height * .05));
  const grain = blur(direct, width, height, 2, 2);
  const data = new Uint8ClampedArray(width * 3 * height * 4).fill(255);
  for (let i = 0; i < direct.length; i++) {
    const light = grain[i] + soft[i] * .22 + (bounceFrom ? bounceFrom(point((i % width + .5) / width, (Math.floor(i / width) + .5) / height)) : 0);
    [Math.sqrt(clamp(light / BAKED_LIGHT)), seen[i], around[i]].forEach((value, field) => {
      const at = (Math.floor(i / width) * width * 3 + field * width + i % width) * 4;
      data[at] = data[at + 1] = data[at + 2] = 255 * value;
    });
  }
  pictures[name] = { width: width * 3, height, data };
  return { at: (u, v) => soft[clamp(Math.floor(v * height), 0, height - 1) * width + clamp(Math.floor(u * width), 0, width - 1)] };
}
const floorLength = YARD.floorNear - YARD.floorFar, wallLength = YARD.wallNear - YARD.wallFar;
// Rows run from the back door to the far door; columns from left to right.
const floor = bake("light-floor", 512, 1024, (u, v) => [(u * 2 - 1) * YARD.wallX, .001, YARD.floorNear - v * floorLength], [0, 1, 0], p => floorOpen(p[0], p[2]));
for (const [name, side] of [["light-wall-west", -1], ["light-wall-east", 1]]) {
  bake(name, 1024, 256, (u, v) => [side * YARD.wallX, (1 - v) * YARD.wallHeight, YARD.wallNear - u * wallLength], [-side, 0, 0], p => wallOpen(p[1], p[2]),
    p => floor.at((side * .9 + 1) / 2, (YARD.floorNear - p[2]) / floorLength) * .5 * Math.exp(-p[1] / 2.5));
}

// Thin clouds for the front: tileable noise, stretched sideways, see-through at top and bottom.
function clouds(width, height) {
  const octaves = [[6, 3, .5], [13, 7, .28], [29, 15, .14], [61, 31, .08]].map(([cols, rows, weight]) => ({ cols, rows, weight, grid: Array.from({ length: cols * (rows + 1) }, random) }));
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let n = 0;
    for (const { cols, rows, weight, grid } of octaves) {
      const u = x / width * cols, v = y / height * rows, i = Math.floor(u), j = Math.floor(v), fu = smooth(u - i, 0, 1), fv = smooth(v - j, 0, 1), at = (a, b) => grid[b * cols + a % cols];
      n += weight * ((at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv);
    }
    const edge = smooth(y / height, 0, .3) * (1 - smooth(y / height, .55, 1)), dense = smooth(n, .47, .78) * edge, i = (y * width + x) * 4;
    data[i] = 214 - 60 * dense; data[i + 1] = 158 - 40 * dense; data[i + 2] = 160 - 18 * dense; data[i + 3] = 255 * dense * .5;
  }
  return { width, height, data };
}
pictures["sunset-clouds"] = clouds(1024, 256);
console.timeEnd("bake");

const browser = await chromium.launch(), page = await browser.newPage();
mkdirSync(new URL("mobile/", OUT), { recursive: true });
let total = 0;
for (const [name, { width, height, data }] of Object.entries(pictures)) for (const small of [false, true]) {
  const packed = Buffer.from(data.buffer).toString("base64");
  const encoded = await page.evaluate(async ({ packed, width, height, small, alpha }) => {
    const raw = Uint8ClampedArray.from(atob(packed), c => c.charCodeAt(0)), full = new OffscreenCanvas(width, height);
    full.getContext("2d").putImageData(new ImageData(raw, width, height), 0, 0);
    const out = new OffscreenCanvas(width >> small, height >> small), ctx = out.getContext("2d");
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(full, 0, 0, out.width, out.height);
    const bytes = new Uint8Array(await (await out.convertToBlob({ type: "image/webp", quality: alpha ? .7 : .86 })).arrayBuffer());
    let text = ""; for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(text);
  }, { packed, width, height, small, alpha: name === "sunset-clouds" });
  const file = new URL(`${small ? "mobile/" : ""}${name}.webp`, OUT);
  writeFileSync(file, Buffer.from(encoded, "base64"));
  if (!small) total += statSync(file).size;
  console.log(file.pathname.split("/images/")[1], (statSync(file).size / 1024).toFixed(1) + " KB");
}
console.log("full set", (total / 1024).toFixed(1) + " KB");
await browser.close();
