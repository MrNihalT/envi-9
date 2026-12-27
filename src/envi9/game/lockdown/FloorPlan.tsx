import { useEffect, useRef } from "react";
import type { Game, Hud } from "./engine";
import { nextObjective } from "./model";
import { createGuide, MAP_KEY, paintPlan, PLAN_TILE } from "./planArt";
import { useFields, type Store } from "./store";

const SIZE = 480;
export default function FloorPlan({ store, game }: { store: Store<Hud>; game: () => Game | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { room, contract, key, tricked, power, rescued } = useFields(store, "room", "contract", "key", "tricked", "power", "rescued");
  const run = game()?.live();
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const guide = createGuide();
    // Drawn from the game's own state on each HUD update, without rendering React again.
    const paint = () => {
      const now = game()?.live();
      if (!now) return;
      const zoom = SIZE / (Math.max(now.level.width, now.level.height) * PLAN_TILE);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.setTransform(zoom, 0, 0, zoom, (SIZE - now.level.width * PLAN_TILE * zoom) / 2, 0);
      paintPlan(ctx, now, 0, zoom, now.contract === "story" ? guide(now) : []);
    };
    paint();
    return store.subscribe(paint);
  }, [store, game]);
  if (!run) return null;
  const done: Partial<Record<string, boolean>> = { K: key, L: tricked, F: power, G: rescued };
  const shown = Object.entries(MAP_KEY).filter(([id]) => run.level.stops.some(stop => stop.kind === id) && (id !== "F" || contract === "blackout" || run.level.tasks.includes("F")));
  return <aside className="ld-map" aria-label="Arkham floor plan">
    <div>FLOOR PLAN <span>N ↑</span></div>
    <canvas width={SIZE} height={SIZE} ref={canvas} aria-label={`Map showing your position and the ${nextObjective(run).room} objective`} />
    <p><b>{room}</b> · {contract === "story" ? "Follow the dashed route" : "Find the highlighted marker"}</p>
    <ul className="ld-map-key" aria-label="Symbols">
      {shown.map(([id, name]) => <li key={id} data-done={done[id] || undefined}><b>{id === "G" ? "H" : id === "L" ? "I" : id === "F" ? "P" : id}</b> {name}</li>)}
    </ul>
  </aside>;
}
