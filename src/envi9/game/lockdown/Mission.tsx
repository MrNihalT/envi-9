import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Crosshair, Flashlight, Footprints, Hand, Map as MapIcon, Pause, Sparkles } from "lucide-react";
import { launch, view, type Hud } from "./engine";
import { CELL, makeRun, nextObjective, PLAN, TASKS, type Contract } from "./model";

const clearInput = { forward: 0, strafe: 0, sprint: false };
const KEYS = new Set(["w", "a", "s", "d", "shift", "arrowleft", "arrowright", "arrowup", "arrowdown"]);
const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const recordKey = (contract: Contract) => `envi9-lockdown-best-${contract}`;
const GUIDE_KEY = "envi9-lockdown-guide-v1";
function needsGuide() {
  try { return localStorage.getItem(GUIDE_KEY) !== "complete"; } catch { return true; }
}
function readBest(contract: Contract) {
  try { return Number(localStorage.getItem(recordKey(contract))) || 0; } catch { return 0; }
}

function FloorPlan({ hud }: { hud: Hud }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { player: { x: playerX, z: playerZ }, yaw, power, key, rescued } = hud;
  const { kind: nextKind, room } = nextObjective({ power, key, rescued });
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const unit = 16;
    ctx.clearRect(0, 0, 240, 240);
    PLAN.forEach((line, z) => [...line].forEach((tile, x) => {
      ctx.fillStyle = tile === "#" ? "#405050" : tile === "G" && !(power && key) ? "#733e62" : "#182a2d";
      ctx.fillRect(x * unit, z * unit, unit - .75, unit - .75);
    }));
    ctx.font = "bold 11px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const point of TASKS) {
      if (point.kind === "c" || point.kind === "F" && power || point.kind === "K" && key || point.kind === "H" && rescued) continue;
      const x = (point.x / CELL + .5) * unit, z = (point.z / CELL + .5) * unit;
      if (nextKind === point.kind) { ctx.fillStyle = "#eccd8a"; ctx.fillRect(x - 7, z - 7, 14, 14); }
      ctx.fillStyle = nextKind === point.kind ? "#152124" : "#afa493";
      ctx.fillText(point.kind === "F" ? "P" : point.kind, x, z);
    }
    ctx.save();
    ctx.translate((playerX / CELL + .5) * unit, (playerZ / CELL + .5) * unit);
    ctx.rotate(-yaw);
    ctx.fillStyle = "#c9f46b";
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }, [playerX, playerZ, yaw, power, key, rescued, nextKind]);
  return <aside className="ld-map" aria-label="Arkham floor plan">
    <div>FLOOR PLAN <span>N ↑</span></div>
    <canvas width={240} height={240} ref={canvas} aria-label="Floor plan showing your position and mission locations" />
    <p><b>{room}</b> · P Power · K Keycard · H Harley · X Exit</p>
  </aside>;
}

const LESSONS = {
  move: ["01 / MOVE", "Walk a few steps", "Drag the left stick in any direction.", "Use W, A, S or D."],
  look: ["02 / LOOK", "Look around", "Swipe the scene with your right thumb.", "Drag the scene or use the arrow keys."],
  decoy: ["03 / POP GUN", "Try a decoy", "Tap Decoy to fire. Batman investigates where it lands.", "Press Q to fire. Batman investigates where it lands."],
  ready: ["READY", "Time to get Harley", "Follow the highlighted objective. Tap Interact near a relay, card, or door.", "Follow the highlighted objective. Press E to use a relay, card, or door."],
} as const;

export default function Mission({ contract, onBriefing }: { contract: Contract; onBriefing: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), ui = useRef<HTMLDivElement>(null);
  const skipCapture = useRef<HTMLButtonElement>(null), primaryAction = useRef<HTMLButtonElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof launch> | null>(null);
  const controls = useRef(new Set<string>());
  const movement = useRef({ id: -1, x: 0, y: 0, originX: 0, originY: 0, radius: 36 });
  const drag = useRef({ id: -1, x: 0, y: 0 });
  const quick = useRef(false);
  const written = useRef(false);
  const [practice] = useState(needsGuide);
  const [hud, setHud] = useState(() => view(makeRun(contract), true, practice ? "move" : null));
  const [error, setError] = useState(false);
  const [openMap, setOpenMap] = useState(false);
  const [audio, setAudio] = useState(false);
  const [locked, setLocked] = useState(false);
  const [sprinting, setSprinting] = useState(false);
  const [best, setBest] = useState(() => readBest(contract));
  const active = hud.phase === "playing" && !error;
  const won = hud.phase === "won";
  const capturing = hud.capturing && !error;
  const booked = hud.phase === "caught" && !error;
  const danger = active && !hud.lesson && hud.seen;
  useEffect(() => {
    const element = canvas.current!;
    let engine: ReturnType<typeof launch> | undefined;
    try { engine = launch(element, contract, setHud, () => setError(true), practice); game.current = engine; }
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
  }, [contract, practice]);
  useEffect(() => {
    if (ui.current) ui.current.inert = !active;
    if (active) stage.current?.focus({ preventScroll: true });
    else {
      if (document.pointerLockElement === canvas.current) document.exitPointerLock?.();
      controls.current.clear();
      movement.current.id = -1;
      movement.current.x = 0;
      movement.current.y = 0;
      stick.current?.removeAttribute("data-dragging");
      stick.current?.style.removeProperty("--dx");
      stick.current?.style.removeProperty("--dy");
      drag.current.id = -1;
      quick.current = false;
      setSprinting(false);
      game.current?.move(clearInput);
      game.current?.turn(0, 0);
      (capturing ? skipCapture.current : primaryAction.current)?.focus({ preventScroll: true });
    }
  }, [active, capturing]);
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
      if (capturing) game.current?.skipCapture();
      else if (active) game.current?.pause();
      else if (hud.phase === "paused") game.current?.resume();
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
    const { originX, originY, radius } = movement.current;
    const x = event.clientX - originX, y = event.clientY - originY;
    const d = Math.hypot(x, y);
    const deadZone = 5;
    const amount = d > deadZone ? Math.min(1, (d - deadZone) / (radius - deadZone)) : 0;
    movement.current.x = d ? x / d * amount : 0;
    movement.current.y = d ? -y / d * amount : 0;
    event.currentTarget.style.setProperty("--dx", `${movement.current.x * radius}px`);
    event.currentTarget.style.setProperty("--dy", `${-movement.current.y * radius}px`);
    applyControls();
  }
  function stopSteer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== movement.current.id) return;
    movement.current.id = -1;
    movement.current.x = 0;
    movement.current.y = 0;
    event.currentTarget.removeAttribute("data-dragging");
    event.currentTarget.style.removeProperty("--dx");
    event.currentTarget.style.removeProperty("--dy");
    applyControls();
  }
  function bindMouse() {
    try { void Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => undefined); }
    catch { /* Mouse drag and keyboard turning work without pointer lock. */ }
  }
  function restart(train = false) {
    written.current = false;
    setOpenMap(false);
    quick.current = false;
    setSprinting(false);
    game.current?.restart(train);
  }
  function startRescue() {
    try { localStorage.setItem(GUIDE_KEY, "complete"); } catch { /* The game still starts. */ }
    restart();
  }
  const lessonCopy = hud.lesson ? LESSONS[hud.lesson] : null;
  const next = nextObjective(hud);

  return (
    <main className="ld-game" data-alert={danger || undefined} data-booked={booked || undefined} onKeyDown={keyDown} onKeyUp={keyUp}>
      <div className="ld-stage" ref={stage} tabIndex={active ? 0 : -1} aria-label="First-person game. W A S D moves, arrow keys look, E interacts, Q shoots a decoy, F toggles the flashlight, M opens the map.">
        <canvas className="ld-canvas" ref={canvas}
          onPointerDown={event => {
            if (!active || event.button !== 0) return;
            if (locked) { game.current?.fire(); return; }
            if (drag.current.id !== -1) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (event.pointerId !== drag.current.id || locked) return;
            game.current?.aim(event.clientX - drag.current.x, event.clientY - drag.current.y, event.pointerType === "touch");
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
          <div className="ld-timer"><span>{hud.lesson ? "PRACTICE" : contract === "story" ? "STORY" : "BLACKOUT"}</span><strong>{hud.lesson ? "—" : format(hud.time)}</strong></div>
          <div className="ld-suspicion" data-alert={hud.seen || undefined}>
            <span>{hud.seen ? "BATMAN SEES YOU" : hud.alarm ? "LOSING SIGHT" : "SUSPICION"}</span>
            <div role="meter" aria-label="Batman’s suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.alarm}><i style={{ transform: `scaleX(${hud.alarm / 100})` }} /></div>
          </div>
          <div className="ld-tools">
            <button type="button" onClick={() => setOpenMap(value => !value)} aria-pressed={openMap} aria-label="Floor plan"><MapIcon aria-hidden="true" size={18}/><span>Map</span></button>
            <button type="button" onClick={() => game.current?.pause()} aria-label="Pause game"><Pause aria-hidden="true" size={18}/><span>Pause</span></button>
          </div>
        </header>
        <ol className="ld-objectives" aria-label="Objectives">
          <li data-done={hud.power || undefined}>{hud.power ? "✓" : "◇"} Power</li>
          <li data-done={hud.key || undefined}>{hud.key ? "✓" : "◇"} Keycard</li>
          <li data-done={hud.rescued || undefined}>{hud.rescued ? "✓" : "◇"} Harley</li>
          <li>◇ Garage</li>
        </ol>
        {!hud.lesson && <p className="ld-next"><span>{next.room}</span>{next.task}</p>}
        {openMap && <FloorPlan hud={hud} />}
        {!openMap && <div className="ld-crosshair" aria-hidden="true" data-ready={!!hud.prompt || undefined} />}
        {lessonCopy && !openMap && <aside className="ld-tutorial">
          <div role="status" aria-live="polite">
            <span>{lessonCopy[0]}</span><strong>{lessonCopy[1]}</strong>
            <p className="ld-touch-copy">{lessonCopy[2]}</p><p className="ld-key-copy">{lessonCopy[3]}</p>
          </div>
          <button type="button" className={hud.lesson === "ready" ? "ld-go" : "ld-skip"} onClick={startRescue}>{hud.lesson === "ready" ? "Start rescue ↗" : "Skip practice"}</button>
        </aside>}
        <div className="ld-feedback">
          {hud.prompt && <p className="ld-target"><kbd>E</kbd>{hud.prompt}</p>}
          {danger ? <p className="ld-message ld-warning" role="status">
            <b>Get behind cover</b><span>{hud.decoyReady ? "Turn a corner or fire a decoy." : "Turn a corner to break Batman’s line of sight."}</span>
          </p> : hud.message && <p className="ld-message" role="status">{hud.message}</p>}
        </div>
        <footer className="ld-input">
          <div className="ld-stick" ref={stick} aria-hidden="true" data-cue={hud.lesson === "move" || undefined}
            onPointerDown={event => {
              if (!active || movement.current.id !== -1 || event.button !== 0) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const padding = Math.min(31, rect.width * .24);
              const x = Math.max(padding, Math.min(rect.width - padding, event.clientX - rect.left));
              const y = Math.max(padding, Math.min(rect.height - padding, event.clientY - rect.top));
              movement.current = { id: event.pointerId, x: 0, y: 0, originX: rect.left + x, originY: rect.top + y, radius: Math.min(40, rect.width * .31) };
              event.currentTarget.style.setProperty("--origin-x", `${x}px`);
              event.currentTarget.style.setProperty("--origin-y", `${y}px`);
              event.currentTarget.setAttribute("data-dragging", "");
              event.currentTarget.setPointerCapture(event.pointerId);
              steer(event);
            }}
            onPointerMove={steer} onPointerUp={stopSteer} onPointerCancel={stopSteer} onLostPointerCapture={stopSteer}>
            <div className="ld-stick-base"><span>↑</span><span>←</span><i /><span>→</span><span>↓</span></div>
            <small>MOVE</small>
          </div>
          <div className="ld-desktop">
            <button type="button" onClick={bindMouse} disabled={locked}>{locked ? "Mouse captured" : "Capture mouse"}</button>
            <span>WASD move · Shift sprint · Drag or use arrows to look</span>
          </div>
          <div className="ld-actions" aria-label="Game actions">
            <button className="ld-run ld-secondary-action" type="button" aria-label="Toggle sprint" aria-pressed={sprinting} onClick={() => { quick.current = !quick.current; setSprinting(quick.current); applyControls(); }}>
              <Footprints aria-hidden="true" size={17}/><span>{sprinting ? "Running" : "Sprint"}</span>
            </button>
            <button className="ld-light ld-secondary-action" type="button" onClick={() => game.current?.flashlight()} aria-pressed={hud.torch} aria-label="Flashlight">
              <Flashlight aria-hidden="true" size={17}/><span>Light</span><kbd>F</kbd>
            </button>
            <button className="ld-pop" type="button" data-cue={hud.lesson === "decoy" || undefined} onClick={() => game.current?.fire()} disabled={!hud.decoyReady || !!hud.lesson && hud.lesson !== "decoy"} aria-label={`Fire decoy, ${hud.charges} remaining`}>
              <Crosshair aria-hidden="true" size={23}/><span>{!hud.decoyReady && hud.charges > 0 && !hud.lesson ? "Resetting" : "Decoy"}</span><small>{hud.charges}</small><kbd>Q</kbd>
            </button>
            <button className="ld-use" type="button" onClick={() => game.current?.use()} disabled={!hud.prompt}>
              <Hand aria-hidden="true" size={21}/><span>Interact</span><kbd>E</kbd>
            </button>
          </div>
        </footer>
      </div>
      {capturing && <section className="ld-booking" aria-labelledby="ld-busted" aria-describedby="ld-capture-detail">
        <header><span>ARKHAM SECURITY</span><span>BOOKING / 09</span></header>
        <div className="ld-capture-title">
          <p>The Joker</p>
          <h1 id="ld-busted">Busted.</h1>
          <p id="ld-capture-detail" role="status">Batman caught Joker.</p>
        </div>
        <button className="ld-capture-skip" type="button" ref={skipCapture} onClick={() => game.current?.skipCapture()}>Skip to results <span aria-hidden="true">↗</span></button>
      </section>}
      {!active && !capturing && <div className="ld-curtain" data-booked={booked || undefined}>
        <section className="ld-panel" aria-labelledby="ld-result">
          <p className="ld-eyebrow">{contract === "story" ? "Arkham / Story" : "Arkham / Blackout"}</p>
          <h1 id="ld-result">{error ? "Scene unavailable" : hud.phase === "paused" ? "Intermission." : won ? "Sweet escape." : hud.phase === "timeout" ? "Lockdown sealed." : "Joker busted."}</h1>
          <p>{error ? "The 3D view could not start. Return to the briefing and retry." : hud.phase === "paused" ? "The timer and patrol are paused." : won ? `You got Harley out in ${format(hud.elapsed)}.` : hud.phase === "timeout" ? "The garage sealed before you reached it. Check Map for the quickest way to each objective." : `Batman caught you at ${format(hud.elapsed)}. Turn a corner to break his line of sight, or fire a decoy to lead him away.`}</p>
          {won && <dl className="ld-score"><div><dt>Score</dt><dd>{hud.score.total}</dd></div><div><dt>Calling cards</dt><dd>{hud.cards}/3</dd></div><div><dt>Local best</dt><dd>{best}</dd></div></dl>}
          {hud.phase === "paused" && !error && <ul className="ld-pause-help">
            <li className="ld-touch-copy">Left thumb moves. Drag the scene with your right thumb to look.</li>
            <li className="ld-key-copy">WASD moves. Drag the scene or use the arrow keys to look.</li>
            <li>Interact when the prompt appears. Decoys draw Batman away.</li>
            <li>Use Map for directions. Sprinting can draw Batman’s attention.</li>
          </ul>}
          <button type="button" className="ld-primary" ref={primaryAction} onClick={error ? onBriefing : hud.phase === "paused" ? () => game.current?.resume() : () => restart()}>
            {error ? "Back to briefing" : hud.phase === "paused" ? "Resume" : won ? "Play again" : "Retry rescue"}
          </button>
          <div className="ld-panel-options">
            {!error && <button type="button" onClick={() => restart(true)}><Sparkles aria-hidden="true" size={14}/> Practice controls</button>}
            {!error && <button type="button" onClick={onBriefing}>Briefing</button>}
            {!error && <button type="button" aria-pressed={audio} onClick={() => { game.current?.sound(!audio); setAudio(!audio); }}>{audio ? "Sound on" : "Sound off"}</button>}
            <a href="/#hall">Exit to ENVI</a>
          </div>
        </section>
      </div>}
    </main>
  );
}
