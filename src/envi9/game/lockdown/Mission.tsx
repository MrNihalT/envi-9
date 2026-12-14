import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { launch, view, type Hud } from "./engine";
import { CELL, makeRun, PLAN, TASKS, type Contract } from "./model";

const clearInput = { forward: 0, strafe: 0, sprint: false };
const KEYS = new Set(["w", "a", "s", "d", "shift", "arrowleft", "arrowright", "arrowup", "arrowdown"]);
const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const recordKey = (contract: Contract) => `envi9-lockdown-best-${contract}`;
function readBest(contract: Contract) {
  try { return Number(localStorage.getItem(recordKey(contract))) || 0; } catch { return 0; }
}

function FloorPlan({ hud }: { hud: Hud }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const unit = 16;
    ctx.clearRect(0, 0, 240, 240);
    PLAN.forEach((line, z) => [...line].forEach((tile, x) => {
      ctx.fillStyle = tile === "#" ? "#405050" : tile === "G" && !(hud.power && hud.key) ? "#733e62" : "#182a2d";
      ctx.fillRect(x * unit, z * unit, unit - .75, unit - .75);
    }));
    ctx.font = "bold 11px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const point of TASKS) {
      if (point.kind === "c" || point.kind === "F" && hud.power || point.kind === "K" && hud.key || point.kind === "H" && hud.rescued) continue;
      ctx.fillStyle = point.kind === "X" ? "#9fead1" : "#edc98a";
      ctx.fillText(point.kind === "F" ? "P" : point.kind, (point.x / CELL + .5) * unit, (point.z / CELL + .5) * unit);
    }
    ctx.save();
    ctx.translate((hud.player.x / CELL + .5) * unit, (hud.player.z / CELL + .5) * unit);
    ctx.rotate(-hud.yaw);
    ctx.fillStyle = "#c9f46b";
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }, [hud.player, hud.yaw, hud.power, hud.key, hud.rescued]);
  return <aside className="ld-map" aria-label="Arkham floor plan">
    <div>FLOOR PLAN <span>N ↑</span></div>
    <canvas width={240} height={240} ref={canvas} aria-label="Floor plan showing your position and mission locations" />
    <p>P Power · K Card · H Harley · X Exit</p>
  </aside>;
}

export default function Mission({ contract, onBriefing }: { contract: Contract; onBriefing: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), ui = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof launch> | null>(null);
  const controls = useRef(new Set<string>());
  const movement = useRef({ id: -1, x: 0, y: 0 });
  const drag = useRef({ id: -1, x: 0, y: 0 });
  const quick = useRef(false);
  const written = useRef(false);
  const [hud, setHud] = useState(() => view(makeRun(contract)));
  const [error, setError] = useState(false);
  const [openMap, setOpenMap] = useState(false);
  const [audio, setAudio] = useState(false);
  const [locked, setLocked] = useState(false);
  const [best, setBest] = useState(() => readBest(contract));
  const active = hud.phase === "playing" && !error;
  const won = hud.phase === "won";
  useEffect(() => {
    const element = canvas.current!;
    let engine: ReturnType<typeof launch> | undefined;
    try { engine = launch(element, contract, setHud, () => setError(true)); game.current = engine; }
    catch { setError(true); }
    function pointerLock() { setLocked(document.pointerLockElement === element); }
    function aim(event: MouseEvent) {
      if (document.pointerLockElement === element) engine?.aim(event.movementX, event.movementY);
    }
    document.addEventListener("pointerlockchange", pointerLock);
    document.addEventListener("mousemove", aim);
    return () => {
      document.removeEventListener("pointerlockchange", pointerLock);
      document.removeEventListener("mousemove", aim);
      if (document.pointerLockElement === element) document.exitPointerLock?.();
      if (game.current === engine) game.current = null;
      engine?.dispose();
    };
  }, [contract]);
  useEffect(() => {
    if (ui.current) ui.current.inert = !active;
    if (active) stage.current?.focus({ preventScroll: true });
    else {
      if (document.pointerLockElement === canvas.current) document.exitPointerLock?.();
      controls.current.clear();
      movement.current = { id: -1, x: 0, y: 0 };
      drag.current.id = -1;
      quick.current = false;
      game.current?.move(clearInput);
      game.current?.turn(0, 0);
      document.querySelector<HTMLElement>(".ld-panel .ld-primary")?.focus({ preventScroll: true });
    }
  }, [active]);
  useEffect(() => {
    if (!won || written.current) return;
    written.current = true;
    const score = Math.max(readBest(contract), hud.score.total);
    try { localStorage.setItem(recordKey(contract), String(score)); } catch { /* Session score still works. */ }
    setBest(score);
  }, [won, hud.score.total, contract]);

  function applyControls() {
    const keys = controls.current;
    const x = movement.current.x + Number(keys.has("d")) - Number(keys.has("a"));
    const y = movement.current.y + Number(keys.has("w")) - Number(keys.has("s"));
    game.current?.move({ forward: Math.max(-1, Math.min(1, y)), strafe: Math.max(-1, Math.min(1, x)), sprint: quick.current || keys.has("shift") });
    game.current?.turn((Number(keys.has("arrowleft")) - Number(keys.has("arrowright"))) * 1.85,
      (Number(keys.has("arrowup")) - Number(keys.has("arrowdown"))) * 1.18);
  }
  function keyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (key === "escape" || key === "p") {
      event.preventDefault();
      if (event.repeat || error) return;
      if (active) game.current?.pause(); else if (hud.phase === "paused") game.current?.resume();
      return;
    }
    if (!active || event.altKey || event.metaKey || event.ctrlKey) return;
    if (KEYS.has(key)) { event.preventDefault(); controls.current.add(key); applyControls(); }
    if (event.repeat) return;
    if (key === "e") game.current?.use();
    if (key === "q") game.current?.fire();
    if (key === "f") game.current?.flashlight();
    if (key === "m") setOpenMap(value => !value);
  }
  function keyUp(event: KeyboardEvent) {
    if (controls.current.delete(event.key.toLowerCase())) applyControls();
  }
  function steer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== movement.current.id) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2, y = event.clientY - rect.top - rect.height / 2;
    const d = Math.hypot(x, y);
    const radius = Math.min(rect.width, rect.height) * .36;
    const denominator = Math.max(radius, d);
    movement.current.x = d < 6 ? 0 : x / denominator;
    movement.current.y = d < 6 ? 0 : -y / denominator;
    event.currentTarget.style.setProperty("--dx", `${movement.current.x * radius}px`);
    event.currentTarget.style.setProperty("--dy", `${-movement.current.y * radius}px`);
    applyControls();
  }
  function stopSteer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== movement.current.id) return;
    movement.current = { id: -1, x: 0, y: 0 };
    event.currentTarget.style.removeProperty("--dx");
    event.currentTarget.style.removeProperty("--dy");
    applyControls();
  }
  function bindMouse() {
    try { void Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => undefined); }
    catch { /* Mouse drag and keyboard turning work without pointer lock. */ }
  }
  const restart = () => { written.current = false; setOpenMap(false); game.current?.restart(); };

  return (
    <main className="ld-game" data-alert={hud.seen || undefined} onKeyDown={keyDown} onKeyUp={keyUp}>
      <div className="ld-stage" ref={stage} tabIndex={active ? 0 : -1} aria-label="First-person game. W A S D moves, arrow keys look, E interacts, Q shoots a decoy, F toggles the flashlight, M opens the map.">
        <canvas className="ld-canvas" ref={canvas}
          onPointerDown={event => {
            if (!active) return;
            if (locked) { game.current?.fire(); return; }
            if (drag.current.id !== -1 || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (event.pointerId !== drag.current.id || locked) return;
            game.current?.aim(event.clientX - drag.current.x, event.clientY - drag.current.y);
            drag.current.x = event.clientX; drag.current.y = event.clientY;
          }}
          onPointerUp={event => { if (drag.current.id === event.pointerId) drag.current.id = -1; }}
          onPointerCancel={() => { drag.current.id = -1; }}
          onLostPointerCapture={() => { drag.current.id = -1; }}
        />
      </div>
      <div className="ld-vignette" aria-hidden="true" />
      <div className="ld-ui" ref={ui}>
        <header className="ld-hud-top">
          <div className="ld-timer"><span>{contract === "story" ? "STORY" : "BLACKOUT"}</span><strong>{format(hud.time)}</strong></div>
          <div className="ld-suspicion" data-alert={hud.seen || undefined}>
            <span>{hud.seen ? "BATMAN SEES YOU" : "SUSPICION"}</span>
            <div role="meter" aria-label="Batman’s suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.alarm}><i style={{ transform: `scaleX(${hud.alarm / 100})` }} /></div>
          </div>
          <div className="ld-tools">
            <button type="button" onClick={() => setOpenMap(value => !value)} aria-pressed={openMap} aria-label="Floor plan">Map</button>
            <button type="button" onClick={() => game.current?.pause()} aria-label="Pause game">Ⅱ</button>
          </div>
        </header>
        <ol className="ld-objectives" aria-label="Objectives">
          <li data-done={hud.power || undefined}>{hud.power ? "✓" : "◇"} Power</li>
          <li data-done={hud.key || undefined}>{hud.key ? "✓" : "◇"} Keycard</li>
          <li data-done={hud.rescued || undefined}>{hud.rescued ? "✓" : "◇"} Harley</li>
          <li>◇ Garage</li>
        </ol>
        {openMap && <FloorPlan hud={hud} />}
        {!openMap && <div className="ld-crosshair" aria-hidden="true" data-ready={!!hud.prompt || undefined} />}
        <div className="ld-feedback">
          {hud.prompt && <p className="ld-target"><kbd>E</kbd>{hud.prompt}</p>}
          {hud.message && <p className="ld-message" role="status">{hud.message}</p>}
        </div>
        <footer className="ld-input">
          <div className="ld-stick" aria-hidden="true"
            onPointerDown={event => {
              if (!active || movement.current.id !== -1 || event.button !== 0) return;
              movement.current.id = event.pointerId;
              event.currentTarget.setPointerCapture(event.pointerId);
              steer(event);
            }}
            onPointerMove={steer} onPointerUp={stopSteer} onPointerCancel={stopSteer} onLostPointerCapture={stopSteer}>
            <span>↑</span><span>←</span><i /><span>→</span><span>↓</span>
          </div>
          <div className="ld-desktop">
            <button type="button" onClick={bindMouse} disabled={locked}>{locked ? "Mouse captured" : "Capture mouse"}</button>
            <span>WASD move · Shift sprint · Drag or use arrows to look</span>
          </div>
          <div className="ld-actions">
            <button className="ld-run" type="button" aria-label="Hold to run" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); quick.current = true; applyControls(); }}
              onPointerUp={() => { quick.current = false; applyControls(); }} onPointerCancel={() => { quick.current = false; applyControls(); }} onLostPointerCapture={() => { quick.current = false; applyControls(); }}>Run</button>
            <button type="button" onClick={() => game.current?.flashlight()} aria-pressed={hud.torch} aria-label="Flashlight">Light <kbd>F</kbd></button>
            <button type="button" onClick={() => game.current?.fire()} disabled={!hud.charges} aria-label={`Fire decoy, ${hud.charges} remaining`}>Pop <small>{hud.charges}</small> <kbd>Q</kbd></button>
            <button className="ld-use" type="button" onClick={() => game.current?.use()} disabled={!hud.prompt}>Use <kbd>E</kbd></button>
          </div>
        </footer>
      </div>
      {!active && <div className="ld-curtain">
        <section className="ld-panel" aria-labelledby="ld-result">
          <p className="ld-eyebrow">{contract === "story" ? "Arkham / Story" : "Arkham / Blackout"}</p>
          <h1 id="ld-result">{error ? "Scene unavailable" : hud.phase === "paused" ? "Intermission." : won ? "Sweet escape." : hud.phase === "timeout" ? "Lockdown sealed." : "Batman got you."}</h1>
          <p>{error ? "The 3D view could not start. Return to the briefing and retry." : hud.phase === "paused" ? "The timer and patrol are paused." : won ? `You got Harley out in ${format(hud.elapsed)}.` : hud.phase === "timeout" ? "The garage sealed before you reached it." : "Watch the patrol light and break line of sight around a corner."}</p>
          {won && <dl className="ld-score"><div><dt>Score</dt><dd>{hud.score.total}</dd></div><div><dt>Calling cards</dt><dd>{hud.cards}/3</dd></div><div><dt>Local best</dt><dd>{best}</dd></div></dl>}
          <button type="button" className="ld-primary" onClick={error ? onBriefing : hud.phase === "paused" ? () => game.current?.resume() : restart}>
            {error ? "Back to briefing" : hud.phase === "paused" ? "Resume" : "Play again"}
          </button>
          <div className="ld-panel-options">
            {!error && <button type="button" onClick={onBriefing}>Briefing</button>}
            {!error && <button type="button" aria-pressed={audio} onClick={() => { game.current?.sound(!audio); setAudio(!audio); }}>{audio ? "Sound on" : "Sound off"}</button>}
            <a href="/#hall">Exit to ENVI</a>
          </div>
        </section>
      </div>}
    </main>
  );
}
