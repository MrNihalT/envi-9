import { hangsAcross } from "./nav";
import type { Level } from "./level";
import type { Run } from "./model";
import { footpath } from "./state";
import { gateOpen, nextObjective, route } from "./model";
import { CELL, type Point } from "./space";

const WING = { north: "#4a3a52", middle: "#4c4433", south: "#29443a", gallery: "#1c3033" } as const;
const ICONS = { K: "K", L: "I", F: "P", G: "H", X: "X", S: "S" } as const;
export const MAP_KEY = { K: "Key", L: "Intercom", F: "Power", S: "Cameras", G: "Cell 09", X: "Exit" } as const;
const layers = new WeakMap<Level, HTMLCanvasElement>();
export const PLAN_TILE = 32;

/** The building itself never changes, so it is painted once per level and then only copied. */
function plan(level: Level) {
  let layer = layers.get(level);
  if (layer) return layer;
  layer = document.createElement("canvas");
  layer.width = level.width * PLAN_TILE; layer.height = level.height * PLAN_TILE;
  const ctx = layer.getContext("2d")!;
  for (let tile = 0; tile < level.walls.length; tile++) {
    const x = tile % level.width, z = (tile - x) / level.width, symbol = level.plan[z][x];
    const region = level.regions[level.regionAt[tile]];
    ctx.fillStyle = symbol === "#" || !region ? "#46585a" : region.doorway ? "#31494a" : WING[region.wing];
    ctx.fillRect(x * PLAN_TILE, z * PLAN_TILE, PLAN_TILE, PLAN_TILE);
    if (symbol === "#") { ctx.fillStyle = "#5a6e6d"; ctx.fillRect(x * PLAN_TILE, z * PLAN_TILE, PLAN_TILE, 3); }
    if (symbol === "o") { ctx.fillStyle = "#9b8a63"; ctx.fillRect(x * PLAN_TILE + 5, z * PLAN_TILE + 5, PLAN_TILE - 10, PLAN_TILE - 10); }
    if (symbol === "v") { ctx.fillStyle = "#91a6a1"; for (let i = 0; i < 4; i++) ctx.fillRect(x * PLAN_TILE + 4, z * PLAN_TILE + 5 + i * 7, PLAN_TILE - 8, 3); }
  }
  layers.set(level, layer);
  return layer;
}
const centre = (value: number) => (value / CELL + .5) * PLAN_TILE;

/** Paints the plan in tile space; the caller sets the scale and turn first. `turn` keeps the lettering upright. */
export function paintPlan(ctx: CanvasRenderingContext2D, run: Run, turn: number, zoom: number, guidance: Point[], names = false) {
  const { level } = run, size = Math.max(1, 13 / zoom / PLAN_TILE * 1.6);
  ctx.drawImage(plan(level), 0, 0);
  if (!gateOpen(run)) {
    const gate = level.stops.find(stop => stop.kind === "G")!;
    ctx.fillStyle = "#b65482"; ctx.fillRect(gate.id % level.width * PLAN_TILE, Math.floor(gate.id / level.width) * PLAN_TILE, PLAN_TILE, PLAN_TILE);
  }
  for (const door of level.doors) if (run.shut.has(door.tile)) {
    const x = centre(door.x), z = centre(door.z), wide = hangsAcross(level, door.tile);
    ctx.fillStyle = "#c79b58"; ctx.fillRect(x - (wide ? 16 : 3), z - (wide ? 3 : 16), wide ? 32 : 6, wide ? 6 : 32);
  }
  for (const tile of run.sealed) {
    const x = tile % level.width * PLAN_TILE, z = Math.floor(tile / level.width) * PLAN_TILE;
    ctx.fillStyle = "#d8584e"; ctx.fillRect(x, z, PLAN_TILE, PLAN_TILE);
    ctx.strokeStyle = "#2a1214"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 6, z + 6); ctx.lineTo(x + 26, z + 26); ctx.moveTo(x + 26, z + 6); ctx.lineTo(x + 6, z + 26); ctx.stroke();
  }
  if (names) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${Math.min(30, 10.5 / zoom)}px "Barlow Condensed", sans-serif`;
    for (const { name, rect: [x0, z0, x1, z1], doorway } of level.regions) {
      if (doorway || name === "Cell 09") continue;
      const words = x1 - x0 < 9 ? name.split(" ") : [name], line = Math.min(30, 10.5 / zoom);
      words.forEach((word, i) => {
        const y = ((z0 + z1) / 2 + .5) * PLAN_TILE + (i - (words.length - 1) / 2) * line;
        ctx.strokeStyle = "#121b1ecc"; ctx.lineWidth = line * .3; ctx.lineJoin = "round"; ctx.strokeText(word, ((x0 + x1) / 2 + .5) * PLAN_TILE, y);
        ctx.fillStyle = "#cdd8c6"; ctx.fillText(word, ((x0 + x1) / 2 + .5) * PLAN_TILE, y);
      });
    }
  }
  if (guidance.length) {
    ctx.beginPath(); ctx.moveTo(centre(run.player.x), centre(run.player.z));
    for (const point of guidance) ctx.lineTo(centre(point.x), centre(point.z));
    ctx.strokeStyle = "#f0c988"; ctx.lineWidth = 2.4 / zoom; ctx.lineJoin = "round"; ctx.setLineDash([6 / zoom, 5 / zoom]); ctx.stroke(); ctx.setLineDash([]);
  }
  const active = nextObjective(run).kind;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const stop of level.stops) {
    const icon = ICONS[stop.kind as keyof typeof ICONS];
    if (!icon || run.used.has(stop.id) || stop.kind === "F" && run.contract === "story" && !level.tasks.includes("F")) continue;
    ctx.save();
    ctx.translate(centre(stop.x), centre(stop.z)); ctx.rotate(turn); ctx.scale(size, size);
    const now = stop.kind === active;
    ctx.fillStyle = now ? "#ebcb8e" : "#121b1ed9"; ctx.fillRect(-11, -11, 22, 22);
    ctx.font = "bold 18px monospace"; ctx.fillStyle = now ? "#152124" : "#e6dac7"; ctx.fillText(icon, 0, 1);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(centre(run.player.x), centre(run.player.z)); ctx.rotate(-run.yaw); ctx.scale(size, size);
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, 9); ctx.lineTo(0, 5); ctx.lineTo(-9, 9); ctx.closePath();
  ctx.fillStyle = "#d6f494"; ctx.strokeStyle = "#172622"; ctx.lineWidth = 3; ctx.stroke(); ctx.fill();
  ctx.restore();
}

/** The way to the next objective, worked out again only when the player reaches another tile or a task is done. */
export function createGuide() {
  let key = "", path: Point[] = [];
  return (run: Run) => {
    const next = nextObjective(run).kind;
    const now = `${Math.round(run.player.x / CELL)},${Math.round(run.player.z / CELL)},${next},${run.rescued},${run.sealed.size}`;
    if (now !== key) {
      key = now;
      const goal = run.level.stops.find(stop => stop.kind === next);
      path = goal ? route(run.player, goal, footpath(run), run.level) : [];
    }
    return path;
  };
}
