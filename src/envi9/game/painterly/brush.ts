/**
 * Hand-painted canvas textures for the game characters. Everything is drawn once at load with seeded
 * randomness, so a figure looks the same on every visit. Textures tile: a stroke that crosses an edge is
 * repeated on the opposite side.
 */
export type Rand = () => number;

/** mulberry32: small, fast and good enough for brush jitter. */
export function seeded(seed: number): Rand {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const channels = (hex: number) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const pack = (r: number, g: number, b: number) => (Math.round(Math.min(255, Math.max(0, r))) << 16) | (Math.round(Math.min(255, Math.max(0, g))) << 8) | Math.round(Math.min(255, Math.max(0, b)));

/** Blends two colours. */
export function mix(a: number, b: number, t: number) {
  const [ar, ag, ab] = channels(a), [br, bg, bb] = channels(b);
  return pack(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}
/** Lightens (amount > 0) or darkens a colour; `warm` pushes it towards amber (> 0) or violet (< 0). */
export function tone(hex: number, amount: number, warm = 0) {
  const [r, g, b] = channels(hex);
  const k = amount >= 0 ? (c: number) => c + (255 - c) * amount : (c: number) => c * (1 + amount);
  return pack(k(r) + warm * 22, k(g) + warm * 6, k(b) - warm * 24);
}
export const css = (hex: number, alpha = 1) => {
  const [r, g, b] = channels(hex);
  return `rgba(${r},${g},${b},${alpha})`;
};

/** Draws `paint` at the position and at its wrapped copies, so strokes continue across tile edges. */
function wrapped(ctx: CanvasRenderingContext2D, size: number, x: number, y: number, reach: number, paint: () => void) {
  for (const dx of [-size, 0, size]) {
    if ((dx < 0 && x + dx + reach < 0) || (dx > 0 && x + dx - reach > size)) continue;
    for (const dy of [-size, 0, size]) {
      if ((dy < 0 && y + dy + reach < 0) || (dy > 0 && y + dy - reach > size)) continue;
      ctx.save();
      ctx.translate(x + dx, y + dy);
      paint();
      ctx.restore();
    }
  }
}

/** One loose gouache stroke: a tapered, slightly bowed ribbon with a few dry bristle streaks inside it. */
export function stroke(ctx: CanvasRenderingContext2D, size: number, rand: Rand, x: number, y: number, angle: number, length: number, width: number, color: number, alpha: number, bristles = true) {
  const bow = (rand() - .5) * width * .9;
  wrapped(ctx, size, x, y, length, () => {
    ctx.rotate(angle);
    ctx.fillStyle = css(color, alpha);
    ctx.beginPath();
    ctx.moveTo(-length / 2, 0);
    ctx.quadraticCurveTo(-length * .1, -width / 2 + bow, length / 2, (rand() - .5) * width * .3);
    ctx.quadraticCurveTo(length * .1, width / 2 + bow, -length / 2, 0);
    ctx.fill();
    if (!bristles) return;
    ctx.lineCap = "round";
    const streaks = 2 + Math.floor(width / 3);
    for (let i = 0; i < streaks; i++) {
      const off = (rand() - .5) * width * .7 + bow * .5;
      ctx.strokeStyle = css(rand() > .5 ? tone(color, .18) : tone(color, -.2), alpha * .55);
      ctx.lineWidth = Math.max(.6, width * .06 * (.5 + rand()));
      ctx.beginPath();
      ctx.moveTo(-length * (.25 + rand() * .2), off);
      ctx.lineTo(length * (.2 + rand() * .25), off + (rand() - .5) * 2);
      ctx.stroke();
    }
  });
}

export type FabricSpec = {
  base: number;
  /** Stroke direction in radians (0 runs across the texture, PI/2 runs along it). */
  grain?: number;
  /** 0 calm … 1 busy brushwork. */
  energy?: number;
  pattern?: "pinstripe" | "checker" | "herringbone" | "knit" | "diamond" | "none";
  patternColor?: number;
  /** Second colour for checks and diamonds. */
  alt?: number;
  /** Horizontal crease bands (fractions of the height) where folds gather. */
  folds?: number[];
  /** Vertical seams (fractions of the width). */
  seams?: number[];
  grime?: number;
  seed?: number;
};

/** Painted cloth: colour-blocked base, a loosely brushed pattern, folds with lit ridges, seams and tooth. */
export function paintFabric(ctx: CanvasRenderingContext2D, size: number, spec: FabricSpec) {
  const rand = seeded(spec.seed ?? 11);
  const base = spec.base;
  const grain = spec.grain ?? Math.PI / 2;
  const energy = spec.energy ?? .6;
  ctx.fillStyle = css(base);
  ctx.fillRect(0, 0, size, size);
  // Broad colour blocking: big soft strokes in lighter, darker, warmer and cooler versions of the base.
  for (let i = 0; i < 30; i++) {
    const c = tone(base, (rand() - .5) * .5, (rand() - .5) * .9);
    stroke(ctx, size, rand, rand() * size, rand() * size, grain + (rand() - .5) * .5, size * (.35 + rand() * .4), size * (.12 + rand() * .14), c, .3, false);
  }
  const pattern = spec.pattern ?? "none";
  const pc = spec.patternColor ?? tone(base, .35);
  ctx.lineCap = "round";
  if (pattern === "pinstripe") {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * size / n;
      ctx.strokeStyle = css(pc, .5 + rand() * .2);
      ctx.lineWidth = size / 230 + rand() * size / 400;
      ctx.beginPath();
      for (let y = -4; y <= size + 4; y += size / 16) ctx.lineTo(x + Math.sin(y * .05 + i) * size * .003 + (rand() - .5) * size * .002, y);
      ctx.stroke();
    }
  } else if (pattern === "checker") {
    const n = 6, cell = size / n, alt = spec.alt ?? tone(base, -.35);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if ((i + j) % 2) continue;
      for (let k = 0; k < 3; k++) stroke(ctx, size, rand, (i + .5) * cell + (rand() - .5) * 3, (j + .2 + k * .3) * cell, (rand() - .5) * .08, cell * 1.02, cell * .42, alt, .75, false);
    }
    for (let i = 0; i <= n; i++) {
      stroke(ctx, size, rand, i * cell, size / 2, Math.PI / 2, size * 1.1, size / 120, pc, .5, false);
      stroke(ctx, size, rand, size / 2, i * cell, 0, size * 1.1, size / 120, pc, .5, false);
    }
  } else if (pattern === "herringbone") {
    const rows = 18, cols = 22;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = (i % 2 ? .55 : -.55) + Math.PI / 2;
      stroke(ctx, size, rand, (i + .5) * size / cols, (j + .5) * size / rows, a, size / rows * .9, size / 140, rand() > .5 ? pc : tone(base, -.18), .28, false);
    }
  } else if (pattern === "knit") {
    const rows = 26, cols = 20;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + .5) * size / cols, y = (j + .5) * size / rows;
      stroke(ctx, size, rand, x - size / cols * .18, y, Math.PI / 2 - .5, size / rows * .9, size / 130, tone(base, .12 + rand() * .1), .35, false);
      stroke(ctx, size, rand, x + size / cols * .18, y, Math.PI / 2 + .5, size / rows * .9, size / 130, tone(base, -.15), .35, false);
    }
  } else if (pattern === "diamond") {
    const n = 4, cell = size / n, alt = spec.alt ?? tone(base, -.45);
    for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) {
      if ((i + j) % 2) continue;
      const cx = (i + (j % 2 ? .5 : 0)) * cell, cy = j * cell / 2;
      wrapped(ctx, size, cx, cy, cell, () => {
        ctx.fillStyle = css(alt, .62);
        ctx.beginPath();
        ctx.moveTo(0, -cell * .5); ctx.lineTo(cell * .5, 0); ctx.lineTo(0, cell * .5); ctx.lineTo(-cell * .5, 0);
        ctx.closePath(); ctx.fill();
      });
    }
  }
  // Mid strokes along the grain give the visible brush direction.
  const mids = Math.round(220 * (.4 + energy));
  for (let i = 0; i < mids; i++) {
    const c = tone(base, (rand() - .45) * .3, (rand() - .5) * .6);
    stroke(ctx, size, rand, rand() * size, rand() * size, grain + (rand() - .5) * .35, size * (.05 + rand() * .1), size * (.012 + rand() * .02), c, .12 + rand() * .1);
  }
  // Folds: a dark crease band with a lit ridge just above it.
  for (const f of spec.folds ?? []) {
    const y = f * size;
    for (let i = 0; i < 9; i++) {
      const x = rand() * size;
      const a = (rand() - .5) * .5;
      stroke(ctx, size, rand, x, y + (rand() - .5) * size * .05, a, size * (.14 + rand() * .16), size * (.012 + rand() * .012), tone(base, -.42, -.4), .35);
      stroke(ctx, size, rand, x + size * .02, y - size * (.025 + rand() * .015), a, size * (.1 + rand() * .12), size * .008, tone(base, .3, .3), .28);
    }
  }
  for (const s of spec.seams ?? []) {
    const x = s * size;
    ctx.strokeStyle = css(tone(base, -.5), .55);
    ctx.lineWidth = size / 220;
    ctx.setLineDash([size / 60, size / 110]);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rand() - .5) * 3, size); ctx.stroke();
    ctx.setLineDash([]);
    stroke(ctx, size, rand, x + size * .012, size / 2, Math.PI / 2, size * 1.1, size * .012, tone(base, -.25), .25, false);
  }
  // Grime blotches near the hem and paper tooth over everything.
  for (let i = 0; i < (spec.grime ?? 0) * 40; i++) {
    stroke(ctx, size, rand, rand() * size, size * (.7 + rand() * .3), rand() * Math.PI, size * (.04 + rand() * .08), size * (.02 + rand() * .04), tone(base, -.5, .6), .15);
  }
  tooth(ctx, size, rand);
}

/** Paper/canvas tooth: fine light and dark speckles. */
export function tooth(ctx: CanvasRenderingContext2D, size: number, rand: Rand, amount = 1) {
  const n = Math.round(size * size * .012 * amount);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = rand() > .5 ? "rgba(255,248,235,0.06)" : "rgba(10,6,20,0.07)";
    const s = 1 + rand() * 1.6;
    ctx.fillRect(rand() * size, rand() * size, s, s);
  }
}

export type SkinSpec = {
  base: number;
  /** Where the face is across the texture width (0.5 for heads built by sculptHead). */
  front?: number;
  blush?: number;
  stubble?: number;
  /** Joker: smudged dark eye make-up and a painted scar grin. */
  clown?: boolean;
  seed?: number;
};

/**
 * Painted skin for a sculpted head (u runs round the head with the face at `front`, v runs top to bottom).
 * Warm and cool mottling, blushed cheeks, cool sockets and a shaded jaw; optional stubble or clown paint.
 */
export function paintSkin(ctx: CanvasRenderingContext2D, size: number, spec: SkinSpec) {
  const rand = seeded(spec.seed ?? 5);
  const base = spec.base;
  const fx = (spec.front ?? .5) * size;
  ctx.fillStyle = css(base);
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    stroke(ctx, size, rand, rand() * size, rand() * size, Math.PI / 2 + (rand() - .5) * .8, size * (.06 + rand() * .12), size * (.02 + rand() * .03), tone(base, (rand() - .5) * .16, (rand() - .5) * 1.2), .16);
  }
  const soft = (x: number, y: number, rx: number, ry: number, color: number, alpha: number) => {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, css(color, alpha)); g.addColorStop(1, css(color, 0));
    wrapped(ctx, size, x, y, Math.max(rx, ry), () => { ctx.scale(rx, ry); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); });
  };
  // Top of head and back: slightly cooler; jaw and under-chin shaded; cool eye sockets; warm cheeks/nose/ears.
  soft(fx, size * .98, size * .5, size * .16, tone(base, -.35, -.6), .5);
  soft(fx, size * .46, size * .045, size * .035, tone(base, -.22, -.8), .55);
  for (const side of [-1, 1]) {
    soft(fx + side * size * .075, size * .43, size * .05, size * .04, tone(base, -.25, -.9), .55);
    soft(fx + side * size * .1, size * .58, size * .06, size * .05, spec.blush ?? tone(base, -.05, 1.6), .38);
    soft(fx + side * size * .25, size * .5, size * .045, size * .07, tone(base, -.08, 1.2), .4);
  }
  soft(fx, size * .5, size * .03, size * .06, tone(base, .02, 1.4), .35);
  if (spec.stubble) {
    for (let i = 0; i < 900 * spec.stubble; i++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
      const x = fx + Math.cos(a) * r * size * .17, y = size * (.74 + Math.sin(a) * r * .1);
      if (y < size * .64) continue;
      ctx.fillStyle = css(tone(base, -.55, -.4), .28);
      ctx.fillRect(x, y, 1.4, 1.4);
    }
  }
  if (spec.clown) {
    // Ragged dark make-up round each eye, dragged downwards with a dry brush.
    for (const side of [-1, 1]) {
      soft(fx + side * size * .075, size * .43, size * .055, size * .05, 0x241433, .8);
      for (let i = 0; i < 10; i++) stroke(ctx, size, rand, fx + side * size * (.06 + rand() * .035), size * (.44 + rand() * .06), Math.PI / 2 + (rand() - .5) * .4, size * (.03 + rand() * .05), size * .006, 0x1c0f28, .5);
    }
    // The painted grin, wider than the mouth and smeared up the cheeks.
    ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = css(k ? 0x9e0f22 : 0xc8162c, .55 - k * .12);
      ctx.lineWidth = size * (.022 - k * .005);
      ctx.beginPath();
      ctx.moveTo(fx - size * .13, size * (.6 + k * .004));
      ctx.quadraticCurveTo(fx, size * (.73 + rand() * .01), fx + size * .13, size * (.59 + k * .006));
      ctx.stroke();
    }
  }
  tooth(ctx, size, rand, .7);
}

/** Painted hair: long strokes following the clump from root (top) to tip, with dark roots and lit tips. */
export function paintHair(ctx: CanvasRenderingContext2D, size: number, base: number, seed = 3) {
  const rand = seeded(seed);
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, css(tone(base, -.25, -.4))); g.addColorStop(1, css(tone(base, .12, .3)));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const c = rand() > .7 ? tone(base, .3 + rand() * .2, .4) : tone(base, -.3 * rand(), -.3);
    stroke(ctx, size, rand, rand() * size, rand() * size, Math.PI / 2 + (rand() - .5) * .25, size * (.2 + rand() * .3), size * (.008 + rand() * .018), c, .3);
  }
  tooth(ctx, size, rand, .5);
}

/**
 * The shader's brush field (data, not colour). R: stroke-shaped offsets that break the light/shadow edge into
 * brush marks. G: broad value variation. B: fine bristle streaks that catch the rim light.
 */
export function paintBrushField(size: number, seed = 21) {
  const rand = seeded(seed);
  const layer = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "rgb(128,128,128)";
    ctx.fillRect(0, 0, size, size);
    draw(ctx);
    return ctx.getImageData(0, 0, size, size).data;
  };
  const r = layer(ctx => { for (let i = 0; i < 160; i++) stroke(ctx, size, rand, rand() * size, rand() * size, .7 + (rand() - .5) * .6, size * (.12 + rand() * .2), size * (.03 + rand() * .05), rand() > .5 ? 0xffffff : 0x000000, .35); });
  const g = layer(ctx => { for (let i = 0; i < 40; i++) stroke(ctx, size, rand, rand() * size, rand() * size, rand() * Math.PI, size * (.3 + rand() * .3), size * (.1 + rand() * .12), rand() > .5 ? 0xffffff : 0x000000, .2, false); });
  const b = layer(ctx => { for (let i = 0; i < 500; i++) stroke(ctx, size, rand, rand() * size, rand() * size, .7 + (rand() - .5) * .3, size * (.04 + rand() * .08), size * .006, rand() > .4 ? 0xffffff : 0x000000, .4, false); });
  const out = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) { out[i * 4] = r[i * 4]; out[i * 4 + 1] = g[i * 4]; out[i * 4 + 2] = b[i * 4]; out[i * 4 + 3] = 255; }
  return out;
}
