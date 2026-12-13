import { jumpHeight, type Chase } from "./chaseModel";

type Ink = CanvasRenderingContext2D;
const INK = "#10191d", PAPER = "#f2e6c7", GREEN = "#c1ef65", PURPLE = "#8951a6";
function path(g: Ink, points: number[], fill: string, stroke = INK, width = 3) {
  g.beginPath(); g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath(); g.fillStyle = fill; g.fill();
  if (width) { g.strokeStyle = stroke; g.lineWidth = width; g.lineJoin = "round"; g.stroke(); }
}
function ellipse(g: Ink, x: number, y: number, rx: number, ry: number, fill: string) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
}
function line(g: Ink, points: number[], color = INK, width = 3) {
  g.beginPath(); g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round"; g.stroke();
}
function label(g: Ink, text: string, x: number, y: number, size: number, color = PAPER, angle = 0) {
  g.save(); g.translate(x, y); g.rotate(angle); g.font = `${size}px Bangers, Impact, sans-serif`;
  g.fillStyle = color; g.textAlign = "center"; g.fillText(text, 0, 0); g.restore();
}

/** Original vector character art. No texture downloads or per-frame image decoding. */
export function joker(g: Ink, x: number, y: number, scale: number, stride = 0, airborne = false) {
  g.save(); g.translate(x, y); g.scale(scale, scale);
  const step = airborne ? 9 : Math.sin(stride) * 13;
  // Long pointed shoes, pinstripe trousers and asymmetrical coat tails.
  path(g, [-22, -61, -3, -59, -9 + step, -9, -33 + step, -5], "#38304e");
  path(g, [2, -60, 24, -60, 32 - step, -8, 10 - step, -8], "#534061");
  path(g, [-32 + step, -10, -8 + step, -10, -6 + step, -1, -47 + step, -1], "#151d21");
  path(g, [10 - step, -10, 31 - step, -10, 44 - step, -2, 10 - step, -1], "#151d21");
  line(g, [-15, -56, -22 + step, -17], "#9a7fa0", 1.5);
  line(g, [14, -56, 23 - step, -17], "#9a7fa0", 1.5);
  path(g, [-32, -115, 30, -115, 39, -40, 6, -57, -6, -42, -41, -31], "#583465");
  path(g, [-25, -119, 21, -119, 27, -64, -26, -64], "#b1c54f");
  path(g, [-10, -123, 10, -123, 13, -111, 0, -98, -14, -111], PAPER);
  path(g, [-5, -113, 4, -113, 10, -82, 0, -74, -8, -83], "#df7950");
  path(g, [-27, -119, -7, -115, -17, -94, -7, -88, -23, -65, -35, -75], PURPLE);
  path(g, [23, -119, 7, -115, 18, -94, 9, -87, 23, -66, 35, -79], "#a370b5");
  // Swinging white gloves and sleeves.
  path(g, [-29, -116, -42, -110, -53, -74 + step, -38, -64 + step, -23, -96], PURPLE);
  path(g, [29, -116, 43, -107, 52, -76 - step, 36, -68 - step, 24, -94], PURPLE);
  ellipse(g, -44, -66 + step, 9, 12, PAPER); ellipse(g, 43, -68 - step, 9, 12, PAPER);
  line(g, [-49, -67 + step, -41, -62 + step], "#7c7881", 1.5);
  // Lapel flower, buttons and chest pocket.
  for (let i = 0; i < 5; i++) ellipse(g, 23 + Math.cos(i * 1.26) * 4, -103 + Math.sin(i * 1.26) * 4, 3, 3, "#e6b5d0");
  ellipse(g, 23, -103, 2, 2, "#f3bc55");
  ellipse(g, 0, -69, 2, 2, INK); line(g, [-29, -80, -17, -80], INK, 2);
  // Angular face, sculpted green hair and the painted grin.
  path(g, [-23, -159, -19, -126, -2, -114, 17, -126, 23, -157, 0, -172], PAPER);
  path(g, [-24, -147, -32, -166, -20, -163, -22, -180, -8, -173, 2, -188, 9, -174, 26, -178, 23, -163, 31, -163, 22, -147, 15, -161, -4, -164, -18, -157], "#3d8d4a");
  line(g, [-19, -166, -9, -174, -6, -167, 3, -178, 9, -168, 18, -171], GREEN, 2);
  path(g, [-18, -146, -6, -143, -10, -138, -18, -140], "#51465b", INK, 1);
  path(g, [5, -143, 18, -148, 17, -140, 9, -138], "#51465b", INK, 1);
  line(g, [-16, -142, -10, -142], PAPER, 2); line(g, [9, -142, 15, -143], PAPER, 2);
  line(g, [0, -144, -4, -134, 2, -134], "#77716a", 1.5);
  path(g, [-17, -135, -6, -130, 5, -130, 18, -136, 9, -122, -3, -120, -13, -126], "#a92f47", "#a92f47", 1);
  path(g, [-12, -132, 0, -128, 14, -133, 7, -126, -4, -125], "#fff5d8", INK, 1);
  line(g, [-4, -128, -3, -124, 2, -125, 3, -128], "#5b3e45", 1);
  line(g, [-20, -138, -22, -130, -15, -124], "#9c9790", 1);
  g.restore();
}

export function batman(g: Ink, x: number, y: number, scale: number, stride = 0) {
  g.save(); g.translate(x, y); g.scale(scale, scale);
  const sway = Math.sin(stride) * 7;
  path(g, [-21, -117, -42, -103, -70 - sway, -8, -43, -22, -22, -7, 0, -19, 22, -7, 44, -22, 70 + sway, -8, 41, -103, 20, -117], "#182333", "#0a1119", 4);
  line(g, [-28, -99, -43, -29, -17, -93, -22, -20], "#36415b", 2);
  line(g, [28, -99, 43, -29, 17, -93, 22, -20], "#36415b", 2);
  path(g, [-21, -67, 0, -64, -8 + sway, -6, -28 + sway, -6], "#243448");
  path(g, [0, -64, 21, -67, 28 - sway, -6, 8 - sway, -6], "#243448");
  path(g, [-29, -112, 28, -112, 24, -65, -24, -65], "#4b566a");
  path(g, [-24, -100, -14, -91, -6, -94, 0, -104, 6, -94, 14, -91, 24, -100, 19, -85, 8, -86, 0, -80, -8, -86, -19, -85], INK, INK, 1);
  path(g, [-25, -70, 25, -70, 24, -60, -24, -60], "#bda25d");
  for (let i = -18; i <= 18; i += 12) path(g, [i - 3, -71, i + 4, -71, i + 4, -59, i - 3, -59], "#dbc478", INK, 1);
  path(g, [-24, -141, -23, -178, -10, -158, 10, -158, 23, -178, 24, -140, 16, -117, -16, -117], "#263447");
  path(g, [-13, -133, 13, -133, 10, -120, -10, -120], "#c5b59e", INK, 1);
  path(g, [-18, -145, -4, -140, -15, -138], "#eff6e6", INK, 1);
  path(g, [18, -145, 4, -140, 15, -138], "#eff6e6", INK, 1);
  line(g, [-5, -125, 5, -125], INK, 2); g.restore();
}

/** Cached city plate: the skyline, hatching and windows are painted once per resize. */
export function cityPlate(width: number, height: number, act = 0) {
  const c = document.createElement("canvas"); c.width = width; c.height = height;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, ["#182c32", "#35283e", "#193c39"][act]);
  sky.addColorStop(.6, ["#526052", "#69526b", "#6b7356"][act]); sky.addColorStop(1, "#182629");
  g.fillStyle = sky; g.fillRect(0, 0, width, height);
  ellipse(g, width * .76, height * .15, 48, 48, "#d2d4a5");
  for (let y = 0; y < height * .65; y += 7) for (let x = 0; x < width; x += 7) {
    ellipse(g, x + (y % 2 ? 3 : 0), y, .65, .65, "#152a3040");
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 16; i++) {
      const x = i * width / 13 - 30, w = width / 12;
      const roof = height * (.27 + ((i * 7 + layer * 3) % 11) / 65 + layer * .08);
      g.fillStyle = layer ? "#172b30" : "#34484b"; g.fillRect(x, roof, w - 4, height - roof);
      path(g, [x, roof, x + w * .5, roof - 19, x + w - 4, roof], g.fillStyle, INK, 0);
      for (let y = roof + 12; y < height * .68; y += 18) for (let wx = x + 6; wx < x + w - 7; wx += 10) {
        g.fillStyle = ((i + Math.floor(y / 18)) % 3) ? "#9d9e6b55" : "#ddd18d99"; g.fillRect(wx, y, 3, 7);
      }
    }
  }
  return c;
}

export function drawChase(g: Ink, width: number, height: number, s: Chase, city: HTMLCanvasElement, reduced: boolean) {
  g.clearRect(0, 0, width, height); g.drawImage(city, 0, 0, width, height);
  const horizon = height * .29, feet = height * .77;
  const project = (lane: number, z: number) => {
    const t = Math.max(0, Math.min(1.18, 1 - z / 3.8));
    return { x: width / 2 + lane * width * .295 * (.18 + .82 * t), y: horizon + (feet - horizon) * t ** 1.65, scale: .18 + .82 * t };
  };
  // Ink perspective: rooftop edges, tar seams, brick parapets and a receding runway.
  path(g, [width * .38, horizon, width * .62, horizon, width + 70, height, -70, height], "#374346");
  path(g, [width * .36, horizon, width * .38, horizon, -70, height, -120, height], "#9b9b78");
  path(g, [width * .62, horizon, width * .64, horizon, width + 120, height, width + 70, height], "#9b9b78");
  for (const lane of [-.5, .5]) {
    const a = project(lane, 3.8), b = project(lane, -.7);
    line(g, [a.x, a.y, b.x, b.y], "#88938766", 2);
  }
  const motion = reduced ? 0 : (s.time * .6) % 1;
  for (let i = 0; i < 9; i++) {
    const z = 3.8 - ((i + motion) / 9) * 4.5;
    const a = project(-1.5, z), b = project(1.5, z);
    line(g, [a.x, a.y, b.x, b.y], "#17272e", 2);
  }
  label(g, ["ACE CHEMICALS", "AMUSEMENT MILE", "MONARCH THEATRE"][Math.min(2, Math.floor(s.time / 20))], width * .23, horizon - 15, 15, "#bbc79a", -.06);
  label(g, "GOTHAM", width * .77, horizon + 35, 22, "#cda990", .06);
  // Bat signal remains static in reduced-motion mode; no flashing/strobing.
  g.save(); g.globalAlpha = .11;
  path(g, [width * .85, horizon, width * .35, 0, width * .7, 0], "#e5e7ba", INK, 0); g.restore();
  for (const row of [...s.rows].sort((a, b) => b.z - a.z)) {
    for (const lane of row.lanes) {
      const p = project(lane, row.z); g.save(); g.translate(p.x, p.y); g.scale(p.scale, p.scale);
      if (row.kind === "gap") {
        path(g, [-44, -13, 30, -14, 45, 13, -37, 15], "#0b171b", "#a7b57f", 2);
        line(g, [-36, -4, 20, -4], "#687878", 1); label(g, "JUMP", 0, -19, 13, GREEN);
      } else if (row.kind === "vent") {
        path(g, [-32, -45, 24, -45, 34, -33, 34, 0, -32, 0], "#7c8d88");
        path(g, [-32, -45, -23, -55, 32, -55, 34, -33, 24, -45], "#b4b4a0");
        for (let y = -35; y < -8; y += 7) line(g, [-23, y, 23, y], "#24373b", 3);
        label(g, "HOP!", 0, -64, 15, GREEN);
      } else {
        line(g, [-30, 0, -30, -88, 30, -88, 30, 0], "#aab3a0", 6);
        path(g, [-40, -80, 40, -80, 40, -24, -40, -24], "#b75561");
        label(g, "DETOUR", 0, -47, 19, PAPER); label(g, "↔", 0, -28, 17, PAPER);
      }
      g.restore();
    }
    if (!row.resolved) {
      const p = project(row.card, row.z); g.save(); g.translate(p.x, p.y - 27 * p.scale); g.rotate(-.15); g.scale(p.scale, p.scale);
      path(g, [-14, -21, 14, -21, 14, 21, -14, 21], PAPER, "#151c23", 2);
      label(g, "J", 0, 9, 24, "#843f81"); label(g, "♠", -8, -11, 9, "#843f81"); g.restore();
    }
  }
  // Ground shadows communicate the jump height without moving the camera.
  const px = width / 2 + s.visualLane * width * .295;
  ellipse(g, px, feet + 2, 27, 7, "#10171c77");
  if (s.decoy > 0) {
    const dx = width / 2 - s.visualLane * width * .15;
    g.save(); g.globalAlpha = Math.min(.65, s.decoy);
    // A cardboard stand-in inside the smoke sells the trick, not just a meter bonus.
    joker(g, dx, feet + 65, .34);
    for (let i = 0; i < 5; i++) ellipse(g, dx + Math.sin(i * 3) * 35, feet + 47 + Math.cos(i) * 20, 24, 28, "#af87bc");
    label(g, "HA HA!", dx, feet + 50, 25, PAPER, -.13); g.restore();
  }
  const batY = feet + 31 + s.gap * .7;
  batman(g, width / 2 + s.batLane * width * .295, batY, .46, reduced ? 0 : s.time * 12);
  joker(g, px, feet - jumpHeight(s) * 74, .52, reduced ? 0 : s.time * 15, s.jump > 0);
  if (s.grace > 0) label(g, "WHAM!", px, feet - 114, 28, "#f3c976", -.15);
  if (s.time > 56) {
    const p = project(0, (60 - s.time) * .4);
    label(g, "EXIT →", width / 2, p.y - 170 * p.scale, 32 * p.scale, GREEN);
  }
  // Corner print marks keep the screen feeling like a comic panel.
  line(g, [12, 32, 12, 12, 32, 12], "#e9dfbd99", 2);
  line(g, [width - 32, height - 12, width - 12, height - 12, width - 12, height - 32], "#e9dfbd99", 2);
}

export function drawCover(canvas: HTMLCanvasElement) {
  canvas.width = 560; canvas.height = 720;
  const g = canvas.getContext("2d"); if (!g) return;
  g.drawImage(cityPlate(560, 720), 0, 0);
  // Print registration, diagonal panel cut, and spotlight.
  path(g, [560, 20, 160, 720, 560, 720], "#6b427755", INK, 0);
  for (let y = 380; y < 720; y += 10) line(g, [0, y, 560, y - 130], "#111b2433", 1);
  batman(g, 390, 510, 1.65, .5);
  g.save(); g.translate(0, 0); g.rotate(-.08); joker(g, 230, 698, 2.55, 1.1); g.restore();
  path(g, [19, 25, 330, 25, 310, 81, 19, 81], GREEN);
  label(g, "GOTHAM AFTER HOURS", 168, 62, 29, INK, -.01);
  label(g, "HA", 452, 180, 78, "#c1ef65", .2); label(g, "HA!", 470, 250, 56, "#c1ef6588", .2);
  path(g, [310, 535, 540, 505, 540, 589, 316, 612], PAPER);
  label(g, "ONE LAST TRICK.", 427, 555, 27, INK, -.1);
  label(g, "ONE VERY BAD IDEA.", 429, 582, 20, INK, -.1);
  label(g, "ENVI • SECRET ISSUE 09", 280, 700, 19, PAPER);
}
