import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeftRight, ArrowRight, ClipboardList, CloudFog, Crosshair, Flashlight, Footprints, Hand, LogOut, Map as MapIcon, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { launch, view } from "./engine";
import { KIT, makeRun, nextObjective, type Contract } from "./model";
import FloorPlan from "./FloorPlan";
import ObjectivePointer from "./ObjectivePointer";
import { CAPTURE_DURATION_MS } from "./captureTiming";
import bustedArt from "./busted-art.webp";

const clearInput = { forward: 0, strafe: 0, sprint: false };
const KEYS = new Set(["w", "a", "s", "d", "shift", "arrowleft", "arrowright", "arrowup", "arrowdown"]);
const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const recordKey = (contract: Contract) => `envi9-lockdown-best-${contract}`;
function readBest(contract: Contract) {
  try { return Number(localStorage.getItem(recordKey(contract))) || 0; } catch { return 0; }
}

export default function Mission({ contract, audioContext, onBriefing }: { contract: Contract; audioContext: AudioContext | null; onBriefing: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), ui = useRef<HTMLDivElement>(null);
  const skipCapture = useRef<HTMLButtonElement>(null), primaryAction = useRef<HTMLButtonElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof launch> | null>(null);
  const controls = useRef(new Set<string>());
  const movement = useRef({ id: -1, x: 0, y: 0, originX: 0, originY: 0, radius: 36 });
  const drag = useRef({ id: -1, x: 0, y: 0 });
  const quick = useRef(false);
  const written = useRef(false);
  const [hud, setHud] = useState(() => view(makeRun(contract)));
  const [error, setError] = useState(false);
  const [openMap, setOpenMap] = useState(false);
  const [audio, setAudio] = useState(!!audioContext);
  const [locked, setLocked] = useState(false);
  const [sprinting, setSprinting] = useState(false);
  const [best, setBest] = useState(() => readBest(contract));
  const active = hud.phase === "playing" && !error;
  const won = hud.phase === "won";
  const capturing = hud.capturing && !error;
  const caught = hud.phase === "caught" && !error;
  const danger = active && hud.seen;
  const alert = active && !hud.distraction ? (danger ? 3 : hud.threat) : 0;
  const checkpoint = contract === "story" && hud.key && (caught || hud.phase === "timeout");
  const tool = KIT[hud.kit];
  useEffect(() => {
    const element = canvas.current!;
    let engine: ReturnType<typeof launch> | undefined;
    try { engine = launch(element, contract, setHud, () => setError(true), audioContext); game.current = engine; }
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
  }, [contract, audioContext]);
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
    if (!won || hud.assisted || written.current) return;
    written.current = true;
    const score = Math.max(readBest(contract), hud.score.total);
    try { localStorage.setItem(recordKey(contract), String(score)); } catch { /* Session score still works. */ }
    setBest(score);
  }, [won, hud.assisted, hud.score.total, contract]);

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
    if (key === "r") game.current?.swap();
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
  function toggleSprint() {
    quick.current = !quick.current;
    setSprinting(quick.current);
    applyControls();
  }
  function toggleSound() {
    const enabled = game.current?.sound(!audio) ?? false;
    setAudio(enabled);
    try { localStorage.setItem("envi9-lockdown-muted", enabled ? "0" : "1"); } catch { /* Sound still works this session. */ }
  }
  function restart(fresh = false) {
    written.current = false;
    setOpenMap(false);
    quick.current = false;
    setSprinting(false);
    game.current?.restart(fresh);
  }
  const next = nextObjective(hud);
  const threatLocation = hud.direction ?? (alert === 2 ? "very close" : "nearby");
  const threatAdvice = alert === 2 ? "Get behind cover" : sprinting || hud.running ? "Stop sprinting" : "Walk quietly";

  return (
    <main className="ld-game" data-alert={danger || undefined} data-threat={alert || undefined} data-caught={caught || undefined} onKeyDown={keyDown} onKeyUp={keyUp}>
      <div className="ld-stage" ref={stage} tabIndex={active ? 0 : -1} aria-label="First-person game. W A S D moves, arrow keys look, E interacts, Q uses the active gadget, R swaps gadgets, F toggles the flashlight, M opens the map.">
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
      {alert > 0 && <div className="ld-sense" aria-hidden="true" data-direction={hud.direction ?? "unknown"}>
        <i /><i /><i /><i />
      </div>}
      <div className="ld-ui" ref={ui}>
        <header className="ld-hud-top">
          <div className="ld-timer"><span>{contract === "story" ? "STANDARD" : "BLACKOUT"}</span><strong>{format(hud.time)}</strong></div>
          <div className="ld-suspicion" data-alert={hud.seen || undefined}>
            <span>{hud.distraction ? `DISTRACTED · ${hud.distraction}S` : hud.seen ? "BATMAN SEES YOU" : hud.alarm ? "LOSING SIGHT" : "SUSPICION"}</span>
            <div role="meter" aria-label="Batman’s suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.alarm}>
              <i style={{ transform: `scaleX(${hud.distraction ? hud.distractionProgress : hud.alarm / 100})` }} data-safe={!!hud.distraction || undefined} />
            </div>
          </div>
          <div className="ld-tools">
            <button type="button" onClick={() => setOpenMap(value => !value)} aria-pressed={openMap} aria-label="Floor plan"><MapIcon aria-hidden="true" size={18}/><span>Map</span></button>
            <button type="button" onClick={toggleSound} aria-label={audio ? "Mute game sound" : "Enable game sound"} aria-pressed={audio}>
              {audio ? <Volume2 aria-hidden="true" size={17}/> : <VolumeX aria-hidden="true" size={17}/>}<span>Sound</span>
            </button>
            <button type="button" onClick={() => game.current?.pause()} aria-label="Pause game"><Pause aria-hidden="true" size={18}/><span>Pause</span></button>
          </div>
        </header>
        <ol className="ld-objectives" aria-label="Objectives">
          <li data-done={hud.key || undefined}>{hud.key ? "✓" : "◇"} Key</li>
          {contract === "blackout" && <li data-done={hud.power || undefined}>{hud.power ? "✓" : "◇"} Power</li>}
          <li data-done={hud.rescued || undefined}>{hud.rescued ? "✓" : "◇"} Harley</li>
          <li>◇ Garage</li>
        </ol>
        <div className="ld-next">
          {contract === "story" && <ObjectivePointer hud={hud} kind={next.kind} />}
          <p role="status"><span>{next.room}</span>{next.task}</p>
        </div>
        {alert > 0 && <p className="ld-threat-caption" role="status">
          {danger ? "Spotted · Get behind cover" : `Batman ${threatLocation} · ${threatAdvice}`}
        </p>}
        {hud.concealment > 0 && !danger && <p className="ld-gear-status">Fog deployed</p>}
        {openMap && <FloorPlan hud={hud} />}
        {!openMap && <div className="ld-crosshair" aria-hidden="true" data-ready={!!hud.prompt || undefined} />}
        <div className="ld-feedback">
          {hud.prompt && <p className="ld-target"><kbd>E</kbd>{hud.prompt}</p>}
          {danger ? <p className="ld-message ld-warning" role="status">
            <b>Get behind cover</b><span>{hud.gadgetReady ? (hud.kit === "fog" ? "Use fog or turn a corner." : "Send a decoy down another hall.") : "Turn a corner to break Batman’s line of sight."}</span>
          </p> : hud.message && <p className="ld-message" role="status">{hud.message}</p>}
        </div>
        <footer className="ld-input">
          <div className="ld-stick" ref={stick} aria-hidden="true" data-running={hud.running || undefined}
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
            <small>{hud.running ? "RUNNING" : "MOVE"}</small>
          </div>
          <div className="ld-desktop">
            <button type="button" onClick={bindMouse} disabled={locked}>{locked ? "Mouse captured" : "Capture mouse"}</button>
            <span>WASD move · Shift sprint · Drag or use arrows to look</span>
          </div>
          <div className="ld-actions" aria-label="Game actions">
            <button className="ld-swap" type="button" onClick={() => game.current?.swap()} aria-label={hud.kit === "pop" ? "Equip pocket fog" : "Equip flag gun"}>
              <ArrowLeftRight aria-hidden="true" size={17} />
              <span><b>{tool.name}</b><small>{hud.popCharges} decoys · {hud.fogCharges} fog</small></span><kbd>R</kbd>
            </button>
            <button className="ld-run ld-secondary-action" type="button" aria-label="Toggle sprint" aria-pressed={sprinting}
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.preventDefault();
                toggleSprint();
              }}
              onClick={event => {
                // Keyboard and assistive activation also work. Pointer taps run on contact, independently of the joystick.
                if (event.detail === 0) toggleSprint();
              }}>
              <Footprints aria-hidden="true" size={17}/><span>{sprinting ? "Sprint on" : "Sprint"}</span>
            </button>
            <button className="ld-light ld-secondary-action" type="button" onClick={() => game.current?.flashlight()} aria-pressed={hud.torch} aria-label="Flashlight">
              <Flashlight aria-hidden="true" size={17}/><span>Light</span><kbd>F</kbd>
            </button>
            <button className="ld-pop" type="button" onClick={() => game.current?.fire()} disabled={!hud.gadgetReady} data-kit={hud.kit}
              aria-label={`Use ${tool.name}, ${hud.charges} remaining`}>
              {hud.kit === "fog" ? <CloudFog aria-hidden="true" size={23} /> : <Crosshair aria-hidden="true" size={23} />}
              <span>{!hud.gadgetReady && hud.charges > 0 ? "Resetting" : tool.action}</span><small>{hud.charges}</small><kbd>Q</kbd>
            </button>
            <button className="ld-use" type="button" onClick={() => game.current?.use()} disabled={!hud.prompt}>
              <Hand aria-hidden="true" size={21}/><span>{hud.prompt === "Unlock Cell 09" ? "Unlock" : "Interact"}</span><kbd>E</kbd>
            </button>
          </div>
        </footer>
      </div>
      {capturing && <section className="ld-capture" data-stage={hud.captureStage ?? undefined} style={{ "--ld-capture-duration": `${CAPTURE_DURATION_MS}ms` } as CSSProperties} aria-label="Batman caught Joker">
        <button className="ld-capture-skip" type="button" ref={skipCapture} onClick={() => game.current?.skipCapture()}>Skip to results <span aria-hidden="true">↗</span></button>
      </section>}
      {!active && !capturing && <div className="ld-curtain" data-caught={caught || undefined}>
        <section className="ld-panel" aria-labelledby="ld-result">
          {caught && <div className="ld-result-art"><img src={bustedArt} width="960" height="540" alt="The Joker grins from behind the bars of an Arkham cell while Batman watches from outside" /></div>}
          <div className="ld-result-copy">
            <p className="ld-eyebrow">{contract === "story" ? "Arkham / Standard" : "Arkham / Blackout"}</p>
            <h1 id="ld-result">{error ? "Scene unavailable" : hud.phase === "paused" ? "Intermission." : won ? "Sweet escape." : hud.phase === "timeout" ? "Lockdown sealed." : "Joker busted."}</h1>
            <p className="ld-result-message">{error ? "The 3D view could not start. Return to the briefing and retry." : hud.phase === "paused" ? "The timer and patrol are paused." : won ? `You got Harley out in ${format(hud.elapsed)}${hud.assisted ? " from the key checkpoint" : ""}.` : checkpoint ? "Your key is secured. Retry from Records and unlock Cell 09 in Holding." : hud.phase === "timeout" ? "The garage sealed before you reached it. Check Map for the quickest way to each objective." : `Batman caught you at ${format(hud.elapsed)}. Use a decoy to move him or fog to break his line of sight.`}</p>
            {won && <dl className="ld-score">
              <div><dt>{hud.assisted ? "Checkpoint score" : "Score"}</dt><dd>{hud.score.total}</dd></div>
              <div><dt>Calling cards</dt><dd>{hud.cards}/3</dd></div>
              {!hud.assisted && <div><dt>Local best</dt><dd>{best}</dd></div>}
            </dl>}
            {hud.phase === "paused" && !error && <ul className="ld-pause-help">
              <li className="ld-touch-copy">Left thumb moves. Drag the scene with your right thumb to look. Tap Sprint to toggle running.</li>
              <li className="ld-key-copy">WASD moves. Drag the scene or use the arrow keys to look.</li>
              <li>Use the key at the front of Cell 09. The intercom outside Records can buy you time by sending Batman west.</li>
              <li className="ld-touch-copy">Tap the gadget name to switch between the flag gun and pocket fog.</li>
              <li className="ld-key-copy">Q uses your gadget. R switches between the flag gun and pocket fog.</li>
              <li>Use Map for directions. When Batman gets close, send a decoy down another hall or drop fog and move around a corner.</li>
            </ul>}
            <button type="button" className="ld-primary" ref={primaryAction} onClick={error ? onBriefing : hud.phase === "paused" ? () => game.current?.resume() : () => restart()}>
              {error ? "Back to briefing" : hud.phase === "paused" ? "Resume" : won ? "Play again" : checkpoint ? "Retry from Records" : "Retry rescue"}
              {caught && <ArrowRight aria-hidden="true" size={22} />}
            </button>
            <div className="ld-panel-options">
              {!error && <button type="button" onClick={onBriefing}>{caught && <ClipboardList aria-hidden="true" size={16} />}<span>Briefing</span></button>}
              {checkpoint && <button type="button" onClick={() => restart(true)}>{caught && <RotateCcw aria-hidden="true" size={16} />}<span>Restart from the beginning</span></button>}
              {!error && <button type="button" aria-pressed={audio} onClick={toggleSound}>
                {caught && (audio ? <Volume2 aria-hidden="true" size={16} /> : <VolumeX aria-hidden="true" size={16} />)}
                <span>{audio ? "Sound on" : "Sound off"}</span>
              </button>}
              <a href="/#hall">{caught && <LogOut aria-hidden="true" size={16} />}<span>Exit to ENVI</span></a>
            </div>
          </div>
        </section>
      </div>}
    </main>
  );
}
