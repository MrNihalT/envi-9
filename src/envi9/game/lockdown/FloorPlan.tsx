import { useEffect, useImperativeHandle, useRef, type PointerEvent, type Ref } from "react";
import { LocateFixed, Minus, Plus } from "lucide-react";
import type { Game, Hud } from "./engine";
import { nextObjective, tasksOf } from "./model";
import { createGuide, MAP_KEY, paintPlan, PLAN_TILE } from "./planArt";
import { CELL } from "./space";
import { useFields, type Store } from "./store";

type Source = { store: Store<Hud>; game: () => Game | null };
/** Matches a canvas to its size on the page, for sharp lines on any screen. Returns pixels per CSS pixel. */
function fit(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return ratio;
}
const onPlan = (value: number) => (value / CELL + .5) * PLAN_TILE;

/** A small map around the player. It turns with him, so up is always where he is looking. */
export function MiniMap({ store, game }: Source) {
  const node = useRef<HTMLCanvasElement>(null);
  const { place } = useFields(store, "place");
  useEffect(() => {
    const canvas = node.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const guide = createGuide();
    let frame = 0, last = 0, drawn = "";
    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      const run = game()?.live();
      if (!run || now - last < 30 || !canvas.clientWidth) return;
      const ratio = fit(canvas), { width, height } = canvas;
      const state = `${run.player.x.toFixed(2)},${run.player.z.toFixed(2)},${run.yaw.toFixed(3)},${run.used.size},${run.shut.size},${width}`;
      if (state === drawn) return;
      drawn = state; last = now;
      const zoom = width / (9.5 * PLAN_TILE);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#0d161b"; ctx.fillRect(0, 0, width, height);
      ctx.translate(width / 2, height * .58); ctx.rotate(run.yaw); ctx.scale(zoom, zoom);
      ctx.translate(-onPlan(run.player.x), -onPlan(run.player.z));
      paintPlan(ctx, run, -run.yaw, zoom / ratio, run.contract === "story" ? guide(run) : []);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [game]);
  return <div className="ld-mini" aria-hidden="true"><canvas ref={node} /><span>{place}</span></div>;
}

export type MapHandle = { zoom(way: number): void };
/** The whole building. Drag to move it, and use the wheel, two fingers, the buttons or + and − to zoom. */
export default function FloorPlan({ store, game, handle }: Source & { handle: Ref<MapHandle> }) {
  const node = useRef<HTMLCanvasElement>(null);
  const lens = useRef({ zoom: 1, x: 0, z: 0, following: true });
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const repaint = useRef(() => {});
  const { room, contract, done, tricked, sealed } = useFields(store, "room", "contract", "done", "tricked", "sealed");
  const run = game()?.live();
  useEffect(() => {
    const canvas = node.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const guide = createGuide();
    // Drawn from the game's own state on each HUD update, without rendering React again.
    const paint = () => {
      const now = game()?.live();
      if (!now || !canvas.clientWidth) return;
      const ratio = fit(canvas), { width, height } = canvas, view = lens.current;
      const wide = now.level.width * PLAN_TILE, tall = now.level.height * PLAN_TILE;
      const zoom = Math.min(width / wide, height / tall) * view.zoom;
      if (view.following) { view.x = onPlan(now.player.x); view.z = onPlan(now.player.z); }
      // The plan never leaves the frame: it is centred when it fits, and stops at its edges when it does not.
      const hold = (at: number, size: number, frame: number) => size * zoom <= frame ? size / 2 : Math.max(frame / 2 / zoom, Math.min(size - frame / 2 / zoom, at));
      view.x = hold(view.x, wide, width); view.z = hold(view.z, tall, height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#0d161b"; ctx.fillRect(0, 0, width, height);
      ctx.setTransform(zoom, 0, 0, zoom, width / 2 - view.x * zoom, height / 2 - view.z * zoom);
      paintPlan(ctx, now, 0, zoom / ratio, now.contract === "story" ? guide(now) : [], true);
      canvas.dataset.zoom = view.zoom.toFixed(2);
    };
    repaint.current = paint;
    paint();
    const size = new ResizeObserver(paint);
    size.observe(canvas);
    // The wheel zooms even while the mouse is captured by the scene.
    const wheel = (event: WheelEvent) => { event.preventDefault(); zoomBy(Math.exp(-event.deltaY * .0016)); };
    window.addEventListener("wheel", wheel, { passive: false });
    const leave = store.subscribe(paint);
    return () => { leave(); size.disconnect(); window.removeEventListener("wheel", wheel); };
  }, [store, game]);

  function zoomBy(factor: number) {
    lens.current.zoom = Math.max(1, Math.min(5, lens.current.zoom * factor));
    repaint.current();
  }
  function pan(dx: number, dy: number) {
    const now = game()?.live(), canvas = node.current;
    if (!now || !canvas) return;
    const scale = Math.min(canvas.clientWidth / now.level.width, canvas.clientHeight / now.level.height) / PLAN_TILE * lens.current.zoom;
    Object.assign(lens.current, { following: false, x: lens.current.x - dx / scale, z: lens.current.z - dy / scale });
    repaint.current();
  }
  function recentre() { lens.current.following = true; repaint.current(); }
  useImperativeHandle(handle, () => ({ zoom: way => { if (way) zoomBy(way > 0 ? 1.35 : 1 / 1.35); else recentre(); } }));
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const held = fingers.current, before = held.get(event.pointerId);
    if (!before) return;
    const spread = () => { const [a, b] = [...held.values()]; return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
    const was = spread();
    held.set(event.pointerId, { x: event.clientX, y: event.clientY });
    pan((event.clientX - before.x) / held.size, (event.clientY - before.y) / held.size);
    if (was > 8) zoomBy(spread() / was);
  }
  const drop = (event: PointerEvent<HTMLCanvasElement>) => { fingers.current.delete(event.pointerId); };
  if (!run) return null;
  const tasks = tasksOf(run), finished = new Set<string>([...tasks.slice(0, done), ...(tricked ? ["L"] : [])]);
  const shown = Object.entries(MAP_KEY).filter(([id]) => run.level.stops.some(stop => stop.kind === id) && (id !== "F" || tasks.includes("F")));
  return <aside className="ld-map" aria-label="Arkham floor plan">
    <div>FLOOR PLAN <span>N ↑</span></div>
    <canvas ref={node} tabIndex={0} role="img" aria-label={`Map showing your position and the ${nextObjective(run).room} objective. Arrow keys move the map, plus and minus zoom.`}
      onPointerDown={event => { fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}
      onKeyDown={event => {
        const way = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[event.key];
        if (!way) return;
        // With the map in focus the arrows move it instead of turning the player.
        event.preventDefault(); event.nativeEvent.stopImmediatePropagation(); pan(way[0], way[1]);
      }} />
    <span className="ld-map-tools">
      <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1.35)}><Plus size={18} aria-hidden="true" /></button>
      <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.35)}><Minus size={18} aria-hidden="true" /></button>
      <button type="button" aria-label="Centre on me" onClick={recentre}><LocateFixed size={17} aria-hidden="true" /></button>
    </span>
    <p><b>{room}</b> · {contract === "story" ? "Follow the dashed route" : "Find the highlighted marker"}{sealed ? " · Red doorways are sealed" : ""}</p>
    <ul className="ld-map-key" aria-label="Symbols">
      {shown.map(([id, name]) => <li key={id} data-done={finished.has(id) || undefined}><b>{id === "G" ? "H" : id === "L" ? "I" : id === "F" ? "P" : id}</b> {name}</li>)}
    </ul>
  </aside>;
}
