/*
 * ENVI 9 Joker certificate card: the seeded pattern.
 * A line-for-line port of style() from docs/envi9-card-reference/card/card.js. Do not change the maths or the
 * order the PRNG is drawn in (suit, front rings, back rings, QR placeholder): the same seed must draw the same
 * card on every device and in every build.
 */

export type Ring = {
  color: string;
  strokeWidth: string;
  paths: string[];
  /** Seconds per clockwise turn. */
  duration: number;
  /** Negative: the ring starts part-way through its turn. */
  delay: number;
};

export type CardStyle = {
  suit: "♠" | "♥" | "♦" | "♣";
  suitColor: string;
  front: Ring[];
  back: Ring[];
  /** The reference's illustrative QR grid. Kept only so the PRNG sequence matches; the card draws a real QR code. */
  qr: [number, number][];
};

// FNV-1a hash of the seed, then mulberry32: a small, deterministic PRNG.
export function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One guilloché band: `lines` closed curves r(θ) = R0 + A·sin(nθ+φ) + B·sin(mθ−2φ).
function band(cx: number, cy: number, R0: number, A: number, n: number, B: number, m: number, lines: number, phase: number) {
  const out: string[] = [];
  for (let i = 0; i < lines; i++) {
    const ph = phase + (i * 2 * Math.PI) / lines / n;
    let d = "";
    for (let s = 0; s <= 360; s += 2) {
      const th = (s * Math.PI) / 180;
      const r = R0 + A * Math.sin(n * th + ph) + B * Math.sin(m * th - 2 * ph);
      d += (s ? "L" : "M") + (cx + r * Math.cos(th)).toFixed(1) + " " + (cy + r * Math.sin(th)).toFixed(1);
    }
    out.push(d);
  }
  return out;
}

// `count` rings between rMin and rMax; every property comes from the seed.
function rings(r: () => number, cx: number, cy: number, rMin: number, rMax: number, count: number, lMin: number, lMax: number) {
  const out: Ring[] = [];
  const width = (rMax - rMin) / count;
  for (let j = 0; j < count; j++) {
    const n = 3 + Math.floor(r() * 15);
    const m = n * (1 + Math.floor(r() * 3)) + 1;
    const B = 1 + r() * 4;
    const R0 = rMin + width * (j + 0.5);
    const room = Math.min(R0 - rMin, rMax - R0) - B;
    const A = Math.max(2, Math.min(room, width * (0.3 + r() * 0.6)));
    const lines = 6 + Math.floor(r() * 16);
    const color = "hsl(" + Math.floor(r() * 360) + " " + (55 + Math.floor(r() * 30)) + "% " + (lMin + Math.floor(r() * (lMax - lMin))) + "%)";
    const strokeWidth = (0.5 + r() * 0.5).toFixed(2);
    const paths = band(cx, cy, R0, A, n, B, m, lines, r() * 6.28);
    const duration = 10 + r() * 22; // seconds per clockwise turn
    const delay = -r() * duration; // start part-way through the turn
    out.push({ color, strokeWidth, paths, duration, delay });
  }
  return out;
}

// Illustrative QR-like grid from the reference (consumes the PRNG exactly as the reference does).
function fakeQr(r: () => number) {
  const F = [
    [0, 0],
    [18, 0],
    [0, 18],
  ];
  const cells: [number, number][] = [];
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      let on = false;
      let zone = false;
      for (const [fx, fy] of F) {
        const dx = x - fx;
        const dy = y - fy;
        if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) zone = true;
        if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) on = Math.max(Math.abs(dx - 3), Math.abs(dy - 3)) !== 2;
      }
      if (!zone) on = r() < 0.48;
      if (on) cells.push([x, y]);
    }
  }
  return cells;
}

export function style(seed: string): CardStyle {
  const r = rng(seed);
  const suits = ["♠", "♥", "♦", "♣"] as const;
  const suitIndex = Math.floor(r() * 4);
  const front = rings(r, 150, 150, 78, 148, 1 + Math.floor(r() * 4), 32, 42);
  const back = rings(r, 179, 257, 102, 178, 2 + Math.floor(r() * 4), 58, 72);
  const qr = fakeQr(r);
  return {
    suit: suits[suitIndex],
    suitColor: suitIndex === 1 || suitIndex === 2 ? "#c8102e" : "#111114",
    front,
    back,
    qr,
  };
}

/** The printed card code: ENVI-XXXX-XXXX from the first eight letters and digits of the card ID. */
export function shortCode(cardId: string) {
  const clean = String(cardId)
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();
  return "ENVI-" + clean.slice(0, 4) + "-" + clean.slice(4, 8);
}
