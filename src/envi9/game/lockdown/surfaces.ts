import * as T from "three";
import { nextRandom } from "./space";

/**
 * One picture for the whole building: floors, walls, posters and every sign. A room then draws in a single call,
 * because all of its geometry points into the same texture.
 */
export type SurfaceName = "plain" | "masonry" | "checks" | "planks" | "concrete" | "grate" | "carpet" | "glazed" | "terrazzo" | "brick" | "wanted" | "patient" | "hazard" | "marble";
const NAMES: SurfaceName[] = ["plain", "masonry", "checks", "planks", "concrete", "grate", "carpet", "glazed", "terrazzo", "brick", "wanted", "patient", "hazard", "marble"];
const SIZE = 2048, TILE = 256, ACROSS = SIZE / TILE, SIGN_TOP = 512, SIGN_W = 408, SIGN_H = 128, SIGN_COLS = 5;
export type SignText = { text: string; sub: string; accent: string };
export type Patch = readonly [u0: number, v0: number, u1: number, v1: number];

export function paintSurfaces(renderer: T.WebGLRenderer, signs: SignText[]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const state = { seed: 82411 }, rand = () => nextRandom(state);
  const speck = (count: number, colors: string[], w: number, h: number) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(rand() * TILE, rand() * TILE, 1 + rand() * w, 1 + rand() * h);
    }
  };
  const stains = (count: number, color: string) => {
    for (let i = 0; i < count; i++) {
      const x = rand() * TILE, y = rand() * TILE;
      const stain = ctx.createLinearGradient(x, y, x + 5, y + 40);
      stain.addColorStop(0, color); stain.addColorStop(1, "#2b383500");
      ctx.fillStyle = stain; ctx.fillRect(x, y, 1 + rand() * 5, 23 + rand() * 38);
    }
  };
  const scratches = (count: number) => {
    for (let i = 0; i < count; i++) {
      ctx.strokeStyle = "#23283140"; ctx.lineWidth = .7 + rand();
      const x = rand() * TILE, y = rand() * TILE;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand() * 16, y + rand() * 16); ctx.stroke();
    }
  };
  const grey = (v: number, warm = 0) => `rgb(${v + warm} ${v + 1} ${v - warm})`;
  const courses = (rowH: number, brickW: number, low: number, spread: number, warm: number) => {
    ctx.fillStyle = "#302e31"; ctx.fillRect(0, 0, TILE, TILE);
    for (let y = 0; y < TILE; y += rowH) for (let col = -1; col < TILE / brickW + 1; col++) {
      const x = col * brickW + (y / rowH % 2 ? brickW / 2 : 0);
      ctx.fillStyle = grey(low + Math.floor(rand() * spread), warm);
      ctx.fillRect(x + 1, y + 1, brickW - 2, rowH - 2);
      ctx.fillStyle = "#dfd6ba33"; ctx.fillRect(x + 2, y + 2, brickW - 4, 2);
      ctx.fillStyle = "#10101944"; ctx.fillRect(x + 1, y + rowH - 3, brickW - 2, 2);
    }
  };
  const poster = (paper: string, title: string, suit: string, suitColor: string, name: string, line: string) => {
    ctx.scale(1, TILE / 352);
    ctx.fillStyle = paper; ctx.fillRect(0, 0, 256, 352);
    ctx.strokeStyle = "#332c32"; ctx.lineWidth = 4; ctx.strokeRect(10, 10, 236, 332);
    ctx.strokeStyle = "#423b3b8a"; ctx.lineWidth = 1; ctx.strokeRect(17, 17, 222, 318);
    ctx.fillStyle = "#292330"; ctx.font = "bold 29px Georgia"; ctx.textAlign = "center";
    ctx.fillText(title, 128, 61, 212);
    ctx.fillStyle = "#312832"; ctx.fillRect(32, 85, 192, 158);
    ctx.fillStyle = suitColor; ctx.font = "bold 148px Georgia"; ctx.fillText(suit, 128, 219, 170);
    ctx.fillStyle = "#292330"; ctx.font = "bold 23px Georgia"; ctx.fillText(name, 128, 277, 216);
    ctx.font = "bold 15px monospace"; ctx.fillText(line, 128, 305, 213);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 ? "#25282a25" : "#ede0c632";
      ctx.fillRect(rand() * 256, rand() * 352, 1 + rand() * 13, 1 + rand() * 4);
    }
  };
  const draw: Record<SurfaceName, () => void> = {
    plain() {},
    masonry() { courses(32, 85.34, 108, 39, 0); speck(105, ["#1019212c", "#b5b09821"], 16, 5); stains(32, "#36302c50"); },
    brick() { courses(21.34, 42.67, 104, 46, 7); speck(80, ["#1019212c", "#b5a08c26"], 12, 4); stains(24, "#36302c50"); },
    checks() {
      ctx.fillStyle = "#393e41"; ctx.fillRect(0, 0, TILE, TILE);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        ctx.fillStyle = (x + y) % 2 ? "#9d9a89" : "#5d6266";
        ctx.fillRect(x * 64 + 1, y * 64 + 1, 62, 62);
        ctx.strokeStyle = (x + y) % 2 ? "#4e4f46" : "#777a6e";
        ctx.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54);
      }
      scratches(68);
    },
    planks() {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = grey(116 + Math.floor(rand() * 34), 9); ctx.fillRect(0, i * 32, TILE, 32);
        ctx.fillStyle = "#1c161455"; ctx.fillRect(0, i * 32 + 30, TILE, 2);
        ctx.fillRect(rand() * TILE, i * 32, 2, 32);
        for (let k = 0; k < 7; k++) { ctx.fillStyle = "#2a201b2b"; ctx.fillRect(rand() * TILE, i * 32 + 4 + rand() * 24, 20 + rand() * 90, 1); }
      }
      scratches(40);
    },
    concrete() {
      ctx.fillStyle = grey(132); ctx.fillRect(0, 0, TILE, TILE);
      speck(900, ["#2127292a", "#e2e2d622", "#33302c22"], 5, 4); stains(14, "#22201c55"); scratches(50);
      ctx.fillStyle = "#23282a77"; ctx.fillRect(0, 0, TILE, 2); ctx.fillRect(0, 0, 2, TILE);
    },
    grate() {
      ctx.fillStyle = "#3a4144"; ctx.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) {
        ctx.fillStyle = (i + k) % 2 ? "#8b9290" : "#71797a";
        ctx.save(); ctx.translate(i * 16 + 8, k * 16 + 8); ctx.rotate((i + k) % 2 ? .78 : -.78); ctx.fillRect(-6, -1.6, 12, 3.2); ctx.restore();
      }
      ctx.strokeStyle = "#20272a"; ctx.lineWidth = 5; ctx.strokeRect(1, 1, TILE - 2, TILE - 2);
      stains(12, "#5a402c44");
    },
    carpet() {
      ctx.fillStyle = grey(118, 4); ctx.fillRect(0, 0, TILE, TILE);
      speck(2600, ["#1f1d2226", "#f1e8d61c"], 2, 2);
      ctx.strokeStyle = "#e9dcb93c"; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(i * 64 + 32, k * 64 + 10); ctx.lineTo(i * 64 + 54, k * 64 + 32); ctx.lineTo(i * 64 + 32, k * 64 + 54); ctx.lineTo(i * 64 + 10, k * 64 + 32); ctx.closePath(); ctx.stroke(); }
    },
    glazed() {
      ctx.fillStyle = "#4a5352"; ctx.fillRect(0, 0, TILE, TILE);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const v = 138 + Math.floor(rand() * 26);
        ctx.fillStyle = grey(v); ctx.fillRect(x * 32 + 1.5, y * 32 + 1.5, 29, 29);
        ctx.fillStyle = "#ffffff2c"; ctx.fillRect(x * 32 + 3, y * 32 + 3, 26, 5);
      }
      stains(22, "#40483a4c");
    },
    terrazzo() {
      ctx.fillStyle = grey(140, 2); ctx.fillRect(0, 0, TILE, TILE);
      speck(1500, ["#4d4a5140", "#efe6cf55", "#7a564c44", "#46605a40"], 5, 5);
      ctx.strokeStyle = "#8b6f45"; ctx.lineWidth = 3; ctx.strokeRect(1, 1, TILE - 2, TILE - 2); scratches(20);
    },
    marble() {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { ctx.fillStyle = (x + y) % 2 ? "#a9a493" : "#4d5058"; ctx.fillRect(x * 128, y * 128, 128, 128); }
      for (let i = 0; i < 46; i++) {
        ctx.strokeStyle = i % 2 ? "#ece6d433" : "#22242b33"; ctx.lineWidth = 1 + rand() * 2;
        let x = rand() * TILE, y = rand() * TILE; ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += rand() * 40 - 12; y += rand() * 40 - 16; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 128, 128); ctx.strokeRect(128, 128, 128, 128);
    },
    hazard() {
      ctx.fillStyle = "#23282a"; ctx.fillRect(0, 0, TILE, TILE); ctx.fillStyle = "#c39a45";
      for (let i = -4; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64 + 32, 0); ctx.lineTo(i * 64 + 160, TILE); ctx.lineTo(i * 64 + 128, TILE); ctx.fill(); }
      speck(120, ["#1c1d1d66", "#1c1d1d33"], 9, 7);
    },
    wanted() { poster("#b1a383", "GOTHAM PD", "♠", "#b1a86b", "THE JOKER", "DETAIN ON SIGHT"); },
    patient() { poster("#8d7789", "PATIENT FILE", "♦", "#d2a5a3", "HARLEY QUINN", "CELL 09"); },
  };
  NAMES.forEach((name, i) => {
    ctx.save();
    ctx.translate(i % ACROSS * TILE, Math.floor(i / ACROSS) * TILE);
    ctx.beginPath(); ctx.rect(0, 0, TILE, TILE); ctx.clip();
    draw[name]();
    ctx.restore();
  });
  const grain = ctx.getImageData(0, 0, SIZE, SIGN_TOP);
  for (let i = 0; i < grain.data.length; i += 4) {
    if (i / 4 % SIZE < TILE && i / 4 < SIZE * TILE) continue;
    const n = (rand() - .5) * 26;
    for (let j = 0; j < 3; j++) grain.data[i + j] += n;
  }
  ctx.putImageData(grain, 0, 0);

  const signAt = new Map<string, Patch>();
  const patch = (x: number, y: number, w: number, h: number, inset: number): Patch => [(x + inset) / SIZE, 1 - (y + h - inset) / SIZE, (x + w - inset) / SIZE, 1 - (y + inset) / SIZE];
  for (const { text, sub, accent } of signs) {
    const key = `${text}|${sub}`;
    if (signAt.has(key)) continue;
    const i = signAt.size, x = i % SIGN_COLS * SIGN_W, y = SIGN_TOP + Math.floor(i / SIGN_COLS) * SIGN_H;
    ctx.save(); ctx.translate(x, y); ctx.scale(SIGN_W / 512, SIGN_H / 160);
    ctx.fillStyle = "#151d22"; ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.strokeRect(7, 7, 498, 146);
    ctx.strokeStyle = "#ae967363"; ctx.lineWidth = 1; ctx.strokeRect(12, 12, 488, 136);
    for (const sx of [23, 489]) for (const sy of [23, 137]) { ctx.fillStyle = "#a49066"; ctx.fillRect(sx - 3, sy - 3, 6, 6); }
    ctx.fillStyle = "#eddcbd"; ctx.textAlign = "center"; ctx.font = "bold 57px Georgia, serif";
    ctx.fillText(text, 256, 78, 470);
    ctx.fillStyle = accent; ctx.font = "bold 26px monospace"; ctx.fillText(sub, 256, 126, 462);
    ctx.restore();
    signAt.set(key, patch(x, y, SIGN_W, SIGN_H, 1));
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const tiles = Object.fromEntries(NAMES.map((name, i) => [name, patch(i % ACROSS * TILE, Math.floor(i / ACROSS) * TILE, TILE, TILE, name === "plain" ? 40 : 2)])) as unknown as Record<SurfaceName, Patch>;
  return { texture, tiles, sign: (item: SignText) => signAt.get(`${item.text}|${item.sub}`)! };
}
export type Surfaces = ReturnType<typeof paintSurfaces>;
