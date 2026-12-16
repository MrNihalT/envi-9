import { useEffect, useMemo, useRef } from "react";
import type { Hud } from "./engine";
import { CELL, gateOpen, nextObjective, PLAN, route, TASKS } from "./model";

const CELL_SIZE = 16;
const WORLD_SCALE = CELL_SIZE / CELL;
const ROOM_NAMES = { K: "Key", L: "Intercom", F: "Power", G: "Cell 09", X: "Exit" };
const ROOM_ICONS = { K: "K", L: "I", F: "P", G: "H", X: "X" };
const center = (n: number) => n * WORLD_SCALE + CELL_SIZE / 2;

function roomShade(x: number, z: number) {
  if (x >= 9 && z < 7) return "#4e3851";
  if (x <= 4 && z === 9) return "#4e4432";
  if (x >= 6 && x <= 8 && z < 4) return "#4e3546";
  if (x <= 4 && z >= 12) return "#29423a";
  return "#182a2d";
}

function headingArrow(ctx: CanvasRenderingContext2D, x: number, y: number, yaw: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-yaw);
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5.5, 5);
  ctx.lineTo(0, 3);
  ctx.lineTo(-5.5, 5);
  ctx.closePath();
  ctx.fillStyle = "#d6f494";
  ctx.strokeStyle = "#172622";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

export default function FloorPlan({ hud }: { hud: Hud }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { player: { x: playerX, z: playerZ }, yaw, key, power, rescued, tricked, contract } = hud;
  const current = nextObjective(hud);
  const activeTask = TASKS.find(task => task.kind === current.kind);
  const gate = gateOpen(hud);
  const cellX = Math.round(playerX / CELL) * CELL;
  const cellZ = Math.round(playerZ / CELL) * CELL;
  const guidance = useMemo(() => contract === "story" && activeTask ? route({ x: cellX, z: cellZ }, activeTask, gate) : [],
    [activeTask, cellX, cellZ, contract, gate]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !canvas.current) return;
    ctx.clearRect(0, 0, canvas.current.width, canvas.current.height);
    for (const [z, row] of PLAN.entries()) {
      for (const [x, tile] of [...row].entries()) {
        ctx.fillStyle = tile === "#" ? "#405050" : tile === "G" && !gate ? "#82405d" : roomShade(x, z);
        ctx.fillRect(x * CELL_SIZE, z * CELL_SIZE, CELL_SIZE - .65, CELL_SIZE - .65);
      }
    }
    if (guidance.length) {
      ctx.beginPath();
      ctx.moveTo(center(playerX), center(playerZ));
      for (const point of guidance) ctx.lineTo(center(point.x), center(point.z));
      ctx.strokeStyle = "#deb87a";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const point of TASKS) {
      if (point.kind === "c" || point.kind === "F" && (contract === "story" || power) ||
        point.kind === "K" && key || point.kind === "G" && rescued) continue;
      const x = center(point.x);
      const z = center(point.z);
      const icon = ROOM_ICONS[point.kind as keyof typeof ROOM_ICONS];
      if (point === activeTask) {
        ctx.fillStyle = "#ebcb8e";
        ctx.fillRect(x - 7, z - 7, 14, 14);
      }
      ctx.fillStyle = point === activeTask ? "#152124" : "#d4c8b6";
      ctx.fillText(icon, x, z);
    }
    headingArrow(ctx, center(playerX), center(playerZ), yaw);
  }, [playerX, playerZ, yaw, power, key, rescued, activeTask, contract, gate, guidance]);

  return <aside className="ld-map" aria-label="Arkham floor plan">
    <div>FLOOR PLAN <span>N ↑</span></div>
    <canvas width={240} height={240} ref={canvas} aria-label={`Map showing your position and the ${current.room} objective`} />
    <p><b>{current.room}</b> · {contract === "story" ? "Follow the dashed route" : "Find the highlighted marker"}</p>
    <ul className="ld-map-key" aria-label="Symbols">
      {Object.entries(ROOM_NAMES).filter(([id]) => id !== "F" || contract === "blackout").map(([id, name]) =>
        <li key={id} data-done={(id === "K" && key) || (id === "L" && tricked) || (id === "F" && power) || (id === "G" && rescued) || undefined}>
          <b>{ROOM_ICONS[id as keyof typeof ROOM_ICONS]}</b> {name}
        </li>)}
    </ul>
  </aside>;
}
