import { stroke } from "./painterly/brush";
/**
 * Procedural canvas textures for the Gotham backstreet. Each painter returns plain canvases; world.ts wraps
 * them in Three.js textures with the right colour space (colour maps sRGB, roughness/emissive data linear).
 * Sizes come from the quality tier, so phones never allocate desktop-sized maps.
 */
export type Rand = () => number;

const make = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  return [canvas, canvas.getContext("2d")!] as const;
};
const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
const grey = (v: number, a = 1) => `rgba(${v},${v},${v},${a})`;

/**
 * Adds grain (`amount` is roughly the +/- range in 0-255 units). Small canvases get true per-pixel noise;
 * large ones overlay a shared 128 px noise tile, which looks the same at street scale and is ~60x cheaper.
 */
let noiseTile: HTMLCanvasElement | null = null;
function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, rnd: Rand, tint = [1, 1, 1]) {
  if (w * h <= 128 * 256) {
    const image = ctx.getImageData(0, 0, w, h);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rnd() - .5) * amount;
      d[i] += n * tint[0]; d[i + 1] += n * tint[1]; d[i + 2] += n * tint[2];
    }
    ctx.putImageData(image, 0, 0);
    return;
  }
  if (!noiseTile) {
    const [tile, t] = make(128, 128);
    const image = t.createImageData(128, 128);
    for (let i = 0; i < image.data.length; i += 4) { const v = 128 + (rnd() - .5) * 255; image.data[i] = image.data[i + 1] = image.data[i + 2] = v; image.data[i + 3] = 255; }
    t.putImageData(image, 0, 0);
    noiseTile = tile;
  }
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = Math.min(1, amount / 70);
  ctx.fillStyle = ctx.createPattern(noiseTile, "repeat")!;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
function blot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color.replace("A", String(alpha))); g.addColorStop(1, color.replace("A", "0"));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** A wandering crack, stroked identically into every given context (colour and roughness stay aligned). */
function crack(contexts: CanvasRenderingContext2D[], x: number, y: number, steps: number, len: number, rnd: Rand) {
  let a = rnd() * Math.PI * 2;
  const points: [number, number][] = [[x, y]];
  for (let i = 0; i < steps; i++) { a += (rnd() - .5) * 1.1; x += Math.cos(a) * len; y += Math.sin(a) * len; points.push([x, y]); }
  for (const ctx of contexts) { ctx.beginPath(); points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); }
}

/** Wet asphalt: aggregate grain, repair patches, cracks and oil; the roughness map carries the puddles. */
export function asphalt(size: number, rnd: Rand) {
  const [color, c] = make(size, size);
  const [rough, r] = make(size, size);
  c.fillStyle = "#262129"; c.fillRect(0, 0, size, size);
  r.fillStyle = grey(208); r.fillRect(0, 0, size, size);
  for (let i = 0; i < 40; i++) blot(c, rnd() * size, rnd() * size, size * (.06 + rnd() * .12), rnd() > .5 ? "rgba(0,0,0,A)" : "rgba(150,130,170,A)", rnd() > .5 ? .22 : .05);
  for (let i = 0; i < 4; i++) {
    const x = rnd() * size, y = rnd() * size, w = size * (.12 + rnd() * .2), h = size * (.06 + rnd() * .12);
    c.fillStyle = "#1e1a22"; c.fillRect(x, y, w, h); c.strokeStyle = "#332d39"; c.lineWidth = Math.max(1, size / 512); c.strokeRect(x, y, w, h);
    r.fillStyle = grey(222); r.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 480; i++) {
    stroke(c, size, rnd, rnd()*size, rnd()*size, (rnd()-.5)*.34, size*(.02+rnd()*.14), size*.01, i%3 ? 0x9886b1 : 0x100d17, .12);
  }
  grain(c, size, size, 34, rnd, [1, .94, 1.08]);
  for (let i = 0; i < size * size * .004; i++) { c.fillStyle = `rgba(210,200,225,${.08 + rnd() * .16})`; c.fillRect(rnd() * size, rnd() * size, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }
  c.strokeStyle = "rgba(8,6,10,.85)"; c.lineWidth = Math.max(1, size / 420);
  r.strokeStyle = grey(240); r.lineWidth = c.lineWidth * 1.5;
  for (let i = 0; i < 7; i++) crack([c, r], rnd() * size, rnd() * size, 20 + Math.floor(rnd() * 30), size / 70, rnd);
  for (let i = 0; i < 4; i++) blot(c, rnd() * size, rnd() * size, size * (.03 + rnd() * .05), "rgba(4,2,8,A)", .5, 1.4, .8);
  // Puddles: smooth, low-roughness pools that pick up the neon from the environment map.
  for (let i = 0; i < 9; i++) blot(r, rnd() * size, rnd() * size, size * (.07 + rnd() * .13), "rgba(40,40,40,A)", .95, 1 + rnd() * .8, .5 + rnd() * .4);
  grain(r, size, size, 24, rnd);
  return { color, rough };
}

/** Concrete paving slabs with joints and stains. */
export function concrete(size: number, rnd: Rand, base = "#4a4452") {
  const [color, c] = make(size, size);
  const [rough, r] = make(size, size);
  c.fillStyle = base; c.fillRect(0, 0, size, size);
  r.fillStyle = grey(226); r.fillRect(0, 0, size, size);
  const slab = size / 4;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `rgba(${rnd() > .5 ? "255,255,255" : "0,0,0"},${rnd() * .06})`; c.fillRect(x * slab, y * slab, slab, slab); }
  grain(c, size, size, 30, rnd);
  c.strokeStyle = "#221e28"; c.lineWidth = Math.max(1.5, size / 200);
  for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * slab, 0); c.lineTo(i * slab, size); c.moveTo(0, i * slab); c.lineTo(size, i * slab); c.stroke(); }
  for (let i = 0; i < 14; i++) blot(c, rnd() * size, rnd() * size, size * (.01 + rnd() * .04), "rgba(10,8,14,A)", .35);
  for (let i = 0; i < 5; i++) blot(r, rnd() * size, rnd() * size, size * (.06 + rnd() * .08), "rgba(90,90,90,A)", .8);
  return { color, rough };
}

export type FacadeStyle = { base: number; mortar: number; kind: "brick" | "panel"; lit: string[] };

/**
 * A building facade tile covering 6 x 12 world units: bricks or concrete panels, four columns of windows
 * on six floors, sills, lintels and grime streaks. The emissive canvas holds only the lit windows.
 */
export function facade(width: number, rnd: Rand, style: FacadeStyle) {
  const height = width * 2, unit = width / 6;
  const [color, c] = make(width, height);
  const [glow, e] = make(width, height);
  c.fillStyle = hex(style.base); c.fillRect(0, 0, width, height);
  e.fillStyle = "#000"; e.fillRect(0, 0, width, height);
  if (style.kind === "brick") {
    const bh = Math.max(3, unit / 7), bw = bh * 2.3;
    c.fillStyle = hex(style.mortar); c.fillRect(0, 0, width, height);
    for (let row = 0, y = 0; y < height; row++, y += bh) {
      for (let x = row % 2 ? -bw / 2 : 0; x < width; x += bw) {
        const k = (rnd() - .5) * 26;
        const b = style.base;
        c.fillStyle = `rgb(${((b >> 16) & 255) + k},${((b >> 8) & 255) + k * .8},${(b & 255) + k * .9})`;
        c.fillRect(x + .8, y + .8, bw - 1.6, bh - 1.6);
      }
    }
  } else {
    c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = Math.max(1, unit / 40);
    for (let y = 0; y < height; y += unit * 2) { c.beginPath(); c.moveTo(0, y); c.lineTo(width, y); c.stroke(); }
    for (let x = 0; x < width; x += unit * 1.5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, height); c.stroke(); }
  }
  for (let i = 0; i < 250; i++) stroke(c, width, rnd, rnd()*width, rnd()*height, i%4 ? .06 : 1.58, width*.13, width*.025, i%2 ? 0x100d17 : 0xf6b96a, .1);
  grain(c, width, height, 22, rnd);
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
    const cx = (.75 + col * 1.5) * unit, cy = (1 + row * 2) * unit;
    const w = .86 * unit, h = 1.22 * unit, x = cx - w / 2, y = cy - h / 2;
    // Grime running down from the sill.
    const streak = c.createLinearGradient(0, y + h, 0, y + h + unit * 1.1);
    streak.addColorStop(0, "rgba(0,0,0,.32)"); streak.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = streak; c.fillRect(x + w * .1, y + h, w * .8, unit * 1.1);
    c.fillStyle = "#5c5562"; c.fillRect(x - unit * .08, y - unit * .1, w + unit * .16, unit * .1);
    c.fillStyle = "#0e0c12"; c.fillRect(x, y, w, h);
    const lit = rnd() < .49;
    const gx = x + unit * .06, gy = y + unit * .06, gw = w - unit * .12, gh = h - unit * .12;
    if (lit) {
      const tone = style.lit[Math.floor(rnd() * style.lit.length)];
      const dressing = rnd();
      for (const ctx of [c, e]) {
        const g = ctx.createLinearGradient(0, gy, 0, gy + gh);
        g.addColorStop(0, tone); g.addColorStop(1, "#1a1020");
        ctx.fillStyle = g; ctx.fillRect(gx, gy, gw, gh);
        ctx.fillStyle = "rgba(0,0,0,.55)";
        if (dressing > .75) {
          for (const side of [0,1]) {
            const edge = gx + side * gw;
            ctx.beginPath(); ctx.moveTo(edge, gy); ctx.lineTo(edge + (1-2*side)*gw*.44, gy);
            ctx.lineTo(edge + (1-2*side)*gw*.1, gy+gh*.7); ctx.lineTo(edge, gy+gh); ctx.fill();
          }
        } else if (dressing < .5) for (let s = gy + 2; s < gy + gh * .55; s += Math.max(2, unit / 14)) ctx.fillRect(gx, s, gw, Math.max(1, unit / 40));
        else if (dressing < .75) { ctx.beginPath(); ctx.ellipse(gx + gw * .55, gy + gh * .45, gw * .13, gw * .15, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(gx + gw * .35, gy + gh * .58, gw * .4, gh * .42); }
      }
    } else {
      const g = c.createLinearGradient(gx, gy, gx + gw, gy + gh);
      g.addColorStop(0, "#1b1726"); g.addColorStop(.55, "#0c0a12"); g.addColorStop(1, "#151222");
      c.fillStyle = g; c.fillRect(gx, gy, gw, gh);
      c.fillStyle = "rgba(190,170,230,.08)"; c.beginPath(); c.moveTo(gx, gy + gh * .7); c.lineTo(gx + gw * .5, gy); c.lineTo(gx + gw * .7, gy); c.lineTo(gx, gy + gh); c.fill();
    }
    c.fillStyle = "#0e0c12"; c.fillRect(cx - unit * .02, y, unit * .04, h);
    c.fillStyle = "#6e6672"; c.fillRect(x - unit * .1, y + h, w + unit * .2, unit * .11);
  }
  const dark = c.createLinearGradient(0, 0, 0, height);
  dark.addColorStop(0, "rgba(0,0,0,0)"); dark.addColorStop(1, "rgba(0,0,0,.2)");
  c.fillStyle = dark; c.fillRect(0, 0, width, height);
  // Faint Ben-Day dots keep the printed-comic feel.
  c.fillStyle = "rgba(255,255,255,.035)";
  const step = Math.max(4, unit / 12);
  for (let y = 0; y < height; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < width; x += step) c.fillRect(x, y, 1.4, 1.4);
  return { color, glow };
}

/** A riveted steel door with rust runs and a spray-painted grin. */
export function door(rnd: Rand) {
  const [canvas, c] = make(128, 256);
  c.fillStyle = "#38463f"; c.fillRect(0, 0, 128, 256);
  grain(c, 128, 256, 26, rnd);
  c.strokeStyle = "#232c27"; c.lineWidth = 4; c.strokeRect(12, 14, 104, 104); c.strokeRect(12, 134, 104, 108);
  c.fillStyle = "#56645b"; for (let y = 6; y < 256; y += 20) { c.fillRect(4, y, 4, 4); c.fillRect(120, y, 4, 4); }
  for (let i = 0; i < 6; i++) { const x = rnd() * 120, g = c.createLinearGradient(0, 120, 0, 256); g.addColorStop(0, "rgba(120,60,20,0)"); g.addColorStop(1, "rgba(120,60,20,.55)"); c.fillStyle = g; c.fillRect(x, 120 + rnd() * 60, 3 + rnd() * 6, 140); }
  c.fillStyle = "#b9b2a3"; c.fillRect(96, 128, 14, 6);
  c.strokeStyle = "rgba(29,221,51,.8)"; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.arc(64, 70, 30, .2, Math.PI - .2); c.stroke();
  c.beginPath(); c.moveTo(44, 50); c.lineTo(52, 56); c.moveTo(84, 50); c.lineTo(76, 56); c.stroke();
  return canvas;
}

/** A corrugated shop shutter. */
export function shutter(rnd: Rand) {
  const [canvas, c] = make(256, 256);
  for (let y = 0; y < 256; y += 8) { c.fillStyle = (y / 8) % 2 ? "#4a4652" : "#3b3742"; c.fillRect(0, y, 256, 8); c.fillStyle = "rgba(255,255,255,.07)"; c.fillRect(0, y, 256, 1); }
  grain(c, 256, 256, 22, rnd);
  c.font = "400 68px Bangers, Impact, sans-serif"; c.fillStyle = "rgba(171,93,238,.75)"; c.textAlign = "center"; c.fillText("HA!", 128, 150);
  const g = c.createLinearGradient(0, 160, 0, 256); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.45)");
  c.fillStyle = g; c.fillRect(0, 160, 256, 96);
  return canvas;
}

export type PaintSpec = { color: number; gloss: number; wear: number; rust: number; seams: number[]; belt: number; tag?: string; primerDoor?: boolean; stripe?: number };

/**
 * Car paint laid out along the body side: u runs rear to front, v runs ground (0) to 1.3 units (1).
 * Dirt collects low and around the wheel arches; scratches and rust follow the car's wear values.
 */
export function carPaint(rnd: Rand, spec: PaintSpec, wheelU: [number, number]) {
  const w = 512, h = 256;
  const [color, c] = make(w, h);
  const [rough, r] = make(w, h);
  const vy = (v: number) => h * (1 - v / 1.3);
  const roughBase = Math.round((.12 + (1 - spec.gloss) * .72) * 255);
  c.fillStyle = hex(spec.color); c.fillRect(0, 0, w, h);
  r.fillStyle = grey(roughBase); r.fillRect(0, 0, w, h);
  const sheen = c.createLinearGradient(0, vy(1.3), 0, vy(.3));
  sheen.addColorStop(0, "rgba(255,255,255,.08)"); sheen.addColorStop(.5, "rgba(255,255,255,0)"); sheen.addColorStop(1, "rgba(0,0,0,.18)");
  c.fillStyle = sheen; c.fillRect(0, 0, w, h);
  grain(c, w, h, 10 + spec.wear * 14, rnd);
  if (spec.primerDoor) {
    const x0 = spec.seams[0] * w, x1 = (spec.seams[1] ?? .8) * w;
    c.fillStyle = "#77716a"; c.fillRect(x0, vy(spec.belt), x1 - x0, vy(.4) - vy(spec.belt));
    r.fillStyle = grey(238); r.fillRect(x0, vy(spec.belt), x1 - x0, vy(.4) - vy(spec.belt));
  }
  if (spec.stripe !== undefined) { c.fillStyle = hex(spec.stripe); c.fillRect(0, vy(spec.belt - .16), w, 4); c.fillRect(0, vy(spec.belt - .2), w, 2); }
  c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2;
  for (const u of spec.seams) { c.beginPath(); c.moveTo(u * w, vy(spec.belt + .02)); c.lineTo(u * w + 4, vy(.42)); c.stroke(); }
  for (const u of spec.seams) { c.fillStyle = "#14121a"; c.fillRect(u * w + 14, vy(spec.belt - .12), 22, 5); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(u * w + 14, vy(spec.belt - .12), 22, 1.5); }
  if (spec.tag) {
    c.save(); c.translate(w * .55, vy(.78)); c.rotate(-.08);
    c.font = "400 58px Bangers, Impact, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.shadowColor = "#1ddd33"; c.shadowBlur = 10; c.fillStyle = "rgba(29,221,51,.85)"; c.fillText(spec.tag, 0, 0);
    c.restore();
  }
  // Scratches and scuffs.
  for (let i = 0; i < 10 + spec.wear * 50; i++) {
    const x = rnd() * w, y = vy(.45 + rnd() * .8), len = 8 + rnd() * 55, a = (rnd() - .5) * .6;
    c.strokeStyle = `rgba(235,225,240,${.15 + rnd() * .3})`; c.lineWidth = rnd() < .8 ? 1 : 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
    r.strokeStyle = grey(225); r.lineWidth = 2; r.beginPath(); r.moveTo(x, y); r.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); r.stroke();
  }
  // Rust: low on the body and around the arches.
  for (let i = 0; i < spec.rust * 34; i++) {
    const nearArch = rnd() < .6;
    const x = nearArch ? (wheelU[rnd() < .5 ? 0 : 1] + (rnd() - .5) * .22) * w : rnd() * w;
    const y = nearArch ? vy(.7 + rnd() * .2) : vy(.38 + rnd() * .3);
    const rad = 3 + rnd() * 12;
    for (let k = 0; k < 5; k++) blot(c, x + (rnd() - .5) * rad * 2, y + (rnd() - .5) * rad, rad * (.5 + rnd()), rnd() > .5 ? "rgba(122,62,26,A)" : "rgba(80,38,18,A)", .85);
    blot(r, x, y, rad * 2, "rgba(245,245,245,A)", .9);
  }
  // Road grime.
  const dirt = c.createLinearGradient(0, vy(.75), 0, vy(.3));
  dirt.addColorStop(0, "rgba(46,38,34,0)"); dirt.addColorStop(1, "rgba(46,38,34,.6)");
  c.fillStyle = dirt; c.fillRect(0, 0, w, h);
  const rDirt = r.createLinearGradient(0, vy(.75), 0, vy(.3));
  rDirt.addColorStop(0, grey(220, 0)); rDirt.addColorStop(1, grey(220, .8));
  r.fillStyle = rDirt; r.fillRect(0, 0, w, h);
  for (const u of wheelU) for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(40,32,28,${.2 + rnd() * .3})`; c.fillRect(u * w + (rnd() - .5) * 120, vy(.4 + rnd() * .5), 2, 2); }
  return { color, rough };
}

/** A five-spoke hubcap. */
export function hubcap() {
  const [canvas, c] = make(128, 128);
  const g = c.createRadialGradient(64, 54, 4, 64, 64, 64);
  g.addColorStop(0, "#e8e6ee"); g.addColorStop(.7, "#8d8a96"); g.addColorStop(1, "#3a3840");
  c.fillStyle = g; c.beginPath(); c.arc(64, 64, 63, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#16141a";
  for (let i = 0; i < 5; i++) { c.save(); c.translate(64, 64); c.rotate((i / 5) * Math.PI * 2); c.beginPath(); c.ellipse(0, -36, 9, 18, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  c.fillStyle = "#c9c6d1"; c.beginPath(); c.arc(64, 64, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#0d0d0d"; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.stroke();
  return canvas;
}

/** Small fabric swatches for the characters. */
export function fabric(kind: "pinstripe" | "checker" | "trench" | "hoodie", rnd: Rand) {
  const [canvas, c] = make(128, 128);
  if (kind === "pinstripe") {
    c.fillStyle = "#5a1f8a"; c.fillRect(0, 0, 128, 128); grain(c, 128, 128, 14, rnd);
    c.fillStyle = "rgba(205,160,255,.45)"; for (let x = 4; x < 128; x += 16) c.fillRect(x, 0, 1.5, 128);
  } else if (kind === "checker") {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#d9a52b" : "#7a2f17"; c.fillRect(x * 16, y * 16, 16, 16); }
    grain(c, 128, 128, 16, rnd);
  } else if (kind === "trench") {
    c.fillStyle = "#6d7c94"; c.fillRect(0, 0, 128, 128); grain(c, 128, 128, 18, rnd);
    c.strokeStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 128; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y + 6); c.stroke(); }
  } else {
    c.fillStyle = "#2b2f3a"; c.fillRect(0, 0, 128, 128); grain(c, 128, 128, 16, rnd);
    c.fillStyle = "rgba(255,255,255,.05)"; for (let x = 0; x < 128; x += 4) c.fillRect(x, 0, 1, 128);
  }
  return canvas;
}

/** Soft radial falloff: blob shadows (dark) and glows (tinted by the material). */
export function radial(size: number, inner = 1, edge = 0) {
  const [canvas, c] = make(size, size);
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(255,255,255,${inner})`); g.addColorStop(.45, `rgba(255,255,255,${inner * .55})`); g.addColorStop(1, `rgba(255,255,255,${edge})`);
  c.fillStyle = g; c.fillRect(0, 0, size, size);
  return canvas;
}

/** A broken, rippled reflection streak for light sources on wet asphalt. */
export function streak(rnd: Rand) {
  const [canvas, c] = make(64, 256);
  for (let y = 0; y < 256; y += 2) {
    const fade = Math.sin((y / 256) * Math.PI) ** .7;
    const wobble = (rnd() - .5) * 10, width = 10 + rnd() * 16;
    const a = fade * (rnd() < .2 ? .25 : .9);
    const g = c.createLinearGradient(32 + wobble - width, 0, 32 + wobble + width, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, y, 64, 2);
  }
  return canvas;
}

/** Night sky: violet glow on the horizon fading to ink. */
export function sky() {
  const [canvas, c] = make(4, 256);
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#07040c"); g.addColorStop(.55, "#1a0d2a"); g.addColorStop(.8, "#33174d"); g.addColorStop(1, "#24113a");
  c.fillStyle = g; c.fillRect(0, 0, 4, 256);
  return canvas;
}

/** Distant skyline silhouettes with a few lit windows. */
export function skyline(rnd: Rand) {
  const [color, c] = make(1024, 256);
  c.clearRect(0, 0, 1024, 256);
  for (let x = 0; x < 1024;) {
    const w = 30 + rnd() * 70, h = 60 + rnd() * 160;
    c.fillStyle = rnd() > .5 ? "#120a1d" : "#170d24"; c.fillRect(x, 256 - h, w, h);
    if (rnd() < .3) { c.fillRect(x + w * .4, 256 - h - 24, 4, 24); }
    for (let y = 256 - h + 8; y < 250; y += 12) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (rnd() < .12) { c.fillStyle = rnd() > .3 ? "rgba(255,207,122,.7)" : "rgba(190,128,255,.7)"; c.fillRect(wx, y, 4, 5); }
    x += w + rnd() * 6;
  }
  return color;
}

/** Neon sign face: glowing tubes on a dark backing board. */
export function neon(text: string, color: string) {
  const [canvas, c] = make(512, 160);
  c.fillStyle = "#0b090e"; c.fillRect(0, 0, 512, 160);
  c.strokeStyle = "#1c1822"; c.lineWidth = 2; for (let y = 8; y < 160; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  c.lineJoin = "round";
  c.shadowColor = color; c.shadowBlur = 22; c.strokeStyle = color; c.lineWidth = 7; c.strokeRect(12, 12, 488, 136);
  c.font = "400 90px Bangers, Impact, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowBlur = 28; c.fillStyle = color; c.fillText(text, 256, 84);
  c.shadowBlur = 0; c.fillStyle = "rgba(255,255,255,.85)"; c.fillText(text, 256, 84);
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.strokeRect(12, 12, 488, 136);
  return canvas;
}

/** Comic signage for props and plates. */
export function label(text: string, background: string, foreground: string, w = 256, h = 128) {
  const [canvas, c] = make(w, h);
  c.fillStyle = background; c.fillRect(0, 0, w, h);
  c.strokeStyle = "#0d0d0d"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  c.font = `400 ${Math.round(h * .62)}px Bangers, Impact, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = foreground; c.fillText(text, w / 2, h * .54);
  return canvas;
}

/** A cast-iron manhole cover. */
export function manhole(rnd: Rand) {
  const [canvas, c] = make(128, 128);
  c.fillStyle = "#1b181f";
  c.beginPath();
  c.arc(64, 64, 63, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#3a3540";
  c.lineWidth = 3;
  for (let r = 14; r < 60; r += 12) {
    c.beginPath();
    c.arc(64, 64, r, 0, Math.PI * 2);
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(64, 64);
    c.rotate((i * Math.PI) / 4);
    c.beginPath();
    c.moveTo(0, 14);
    c.lineTo(0, 58);
    c.stroke();
    c.restore();
  }
  grain(c, 128, 128, 20, rnd);
  c.font = "700 12px 'Space Mono', monospace";
  c.fillStyle = "#4a4452";
  c.textAlign = "center";
  c.fillText("GOTHAM", 64, 68);
  return canvas;
}

/** Torn, screen-printed pennants hanging from the gantry. */
export function pennant(index: number, accent: number, rnd: Rand) {
  const [sheet, ctx] = make(256, 512);
  const color = "#" + accent.toString(16).padStart(6, "0");
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 0);
  for (let x = 256; x >= 0; x -= 4) ctx.lineTo(x, 425 + Math.abs(128 - x) * 0.5 - rnd() * 22);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#1b1026";
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = color;
  for (let i = -6; i < 10; i++) {
    ctx.save();
    ctx.translate(128, 130);
    ctx.rotate((i * Math.PI) / 8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-25, 400);
    ctx.lineTo(25, 400);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#21152e";
  ctx.fillRect(22, 24, 212, 346);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 32, 196, 330);
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = "152px Georgia";
  ctx.fillText(["♣", "♦", "♠", "♥", "♣", "♠"][index], 128, 172);
  ctx.fillStyle = "#f2ede2";
  ctx.font = "84px Bangers";
  ctx.fillText(["HA!", "ACE", "9TH", "WET", "STOP", "FIN"][index], 128, 267, 174);
  ctx.font = "700 32px Space Mono";
  ctx.fillText("— 0" + (index + 1) + " —", 128, 330);
  for (let i = 0; i < 240; i++) stroke(ctx, 256, rnd, rnd() * 256, rnd() * 512, 0.85, 50, 4, 0x181022, 0.22);
  grain(ctx, 256, 512, 45, rnd);
  return sheet;
}

/** Repaint the same impact sequence for every stage, keeping old scars in place. */
export function coverDamage(kind: string, hits: number, size: number) {
  const [sheet, c] = make(size, size / 2);
  c.scale(size / 512, size / 512);
  const wood = kind === "crate",
    concrete = kind === "barrier";
  const raw = wood ? "#ffca75" : concrete ? "#e0dad0" : "#c2d9ed";
  const points = [
    [153, 112],
    [360, 154],
    [297, 61],
    [85, 188],
    [440, 79],
    [246, 176],
  ];
  let seed = 97;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [x, y] of points.slice(0, hits)) {
    c.save();
    c.translate(x, y);
    c.rotate(rand() * 0.45 - 0.225);
    const soot = c.createRadialGradient(0, 0, 4, 0, 0, 99);
    soot.addColorStop(0, "#08060bfa");
    soot.addColorStop(0.48, "#170f1ab5");
    soot.addColorStop(1, "#100c1700");
    c.fillStyle = soot;
    c.fillRect(-100, -100, 200, 200);
    for (let ray = 0; ray < 10; ray++) {
      c.save();
      const angle = wood ? (ray % 2) * Math.PI + (rand() - 0.5) * 0.94 : ray * 0.628 + rand() * 0.25;
      c.rotate(angle);
      const length = (wood ? 166 : concrete ? 148 : 88) * (0.32 + rand() * 0.68);
      c.beginPath();
      c.moveTo(0, 0);
      for (let n = 1; n <= 6; n++) c.lineTo((length * n) / 6, (rand() - 0.5) * (wood ? 7 : 21));
      c.strokeStyle = raw;
      c.lineWidth = wood ? 7 : 5;
      c.stroke();
      c.translate(0, 2);
      c.strokeStyle = "#100b15";
      c.lineWidth = wood ? 5 : 3;
      c.stroke();
      c.fillStyle = ray % 2 ? raw : "#1b111a";
      c.fillRect(length + 4, rand() * 24 - 12, wood ? 16 : 6, 4);
      c.restore();
    }
    c.beginPath();
    for (let n = 0; n < 20; n++) {
      const a = (n * Math.PI) / 10,
        r = 14 + rand() * 18;
      c.lineTo(Math.cos(a) * r * (wood ? 1.75 : 1), Math.sin(a) * r);
    }
    c.closePath();
    c.lineWidth = 8;
    c.strokeStyle = raw;
    c.stroke();
    c.fillStyle = "#100b14";
    c.fill();
    c.restore();
  }
  return sheet;
}
