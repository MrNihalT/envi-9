import { useCallback, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent, type ReactNode, type RefObject } from "react";
import { ArrowLeftRight, ArrowDownToLine, ArrowRight, ClipboardList, CloudFog, Crosshair, Flashlight, Footprints, Hand, LogOut, Map as MapIcon, Pause, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { launch, view, type Game, type Hud } from "./engine";
import { KIT, levelFor, makeRun, tasksOf, type Contract } from "./model";
import type { Lesson } from "./lessons";
import { createStore, useFields, type Store } from "./store";
import FloorPlan, { MiniMap, type MapHandle } from "./FloorPlan";
import ObjectivePointer from "./ObjectivePointer";
import { CAPTURE_DURATION_MS } from "./captureTiming";
import { createControls, type Controls, type ControlState } from "./controls";
import { loadSettings, saveSettings, type Settings } from "./settings";
import SettingsPanel from "./SettingsPanel";
import bustedArt from "./busted-art.webp";

const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

type HudStore = { store: Store<Hud> };
function Timer({ store }: HudStore) {
  const { contract, time } = useFields(store, "contract", "time");
  return <div className="ld-timer"><span>{contract === "story" ? "STANDARD" : "BLACKOUT"}</span><strong>{format(time)}</strong></div>;
}
function Suspicion({ store }: HudStore) {
  const { alarm, seen, distraction, distractionProgress } = useFields(store, "alarm", "seen", "distraction", "distractionProgress");
  const { reason, heard, watcher, mood, alarmed } = useFields(store, "reason", "heard", "watcher", "mood", "alarmed");
  const calm = mood === "patrol" ? "SUSPICION" : MOODS[mood];
  return <div className="ld-suspicion" data-alert={seen || undefined} data-mood={mood}>
    <span>{seen ? `${watcher} · ${reason}` : heard ? `NOISE · ${reason}` : alarmed ? "ALARM · BATMAN IS COMING" : distraction ? `DISTRACTED · ${distraction}S` : calm}</span>
    <div role="meter" aria-label="Batman’s suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={alarm}>
      <i style={{ transform: `scaleX(${distraction && !seen ? distractionProgress : alarm / 100})` }} data-safe={!!distraction && !seen || undefined} />
    </div>
  </div>;
}
/** What Batman is doing, in two words. */
const MOODS = { patrol: "On patrol", curious: "Batman is curious", investigate: "Batman investigates", chase: "Batman is after you", search: "Batman is searching", return: "Batman gives up" } as const;
/** Lines people say, so nothing depends on hearing them. */
function Caption({ store }: HudStore) {
  const { cue, speaker } = useFields(store, "cue", "speaker");
  return cue ? <p className="ld-caption" role="status"><b>{speaker}</b> {cue}</p> : null;
}
function HarleyButton({ store, onClick }: Press) {
  const { rescued, waiting } = useFields(store, "rescued", "waiting");
  if (!rescued) return null;
  return <button className="ld-harley ld-secondary-action" type="button" onClick={onClick} aria-label={waiting ? "Tell Harley to follow" : "Tell Harley to wait"}>
    <span>{waiting ? "Follow me" : "Wait here"}</span><kbd>G</kbd>
  </button>;
}
function Sense({ store }: HudStore) {
  const { direction } = useFields(store, "direction");
  return <div className="ld-sense" aria-hidden="true" data-direction={direction ?? "unknown"}><i /><i /><i /><i /></div>;
}
const TASK_LABEL = { K: "Key", F: "Power", S: "Cameras", G: "Harley", X: "Garage" } as const;
function Objectives({ store, night }: HudStore & { night: number }) {
  const { contract, done } = useFields(store, "contract", "done");
  return <ol className="ld-objectives" aria-label="Objectives">
    {tasksOf({ level: levelFor(night), contract }).map((kind, i) => <li key={kind} data-done={i < done || undefined} data-now={i === done || undefined}>{i < done ? "✓" : "◇"} {TASK_LABEL[kind as keyof typeof TASK_LABEL]}</li>)}
  </ol>;
}
/** Names each room as the player walks in. */
function RoomName({ store }: HudStore) {
  const { place } = useFields(store, "place");
  return place ? <p className="ld-place" role="status" key={place}>{place}</p> : null;
}
/** Night 1 explains itself, one line at a time. */
const LESSONS: Record<Lesson, ReactNode> = {
  walk: <><span className="ld-key-copy">WASD to walk, and click the scene to look around.</span><span className="ld-touch-copy">Left thumb walks. Drag anywhere else to look.</span></>,
  follow: <>Follow the arrow to the key. <span className="ld-key-copy">M opens</span><span className="ld-touch-copy">Map shows</span> the whole floor.</>,
  hide: <>Batman is close. Stay out of his sight, and <span className="ld-key-copy">press C to</span><span className="ld-touch-copy">tap Crouch to</span> move silently.</>,
  gadget: <><span className="ld-key-copy">Q fires</span><span className="ld-touch-copy">Decoy fires</span> your flag gun. Batman goes to look at the noise.</>,
  call: <>That intercom can send Batman to the other end of the building.</>,
  harley: <>Harley follows you. <span className="ld-key-copy">G asks</span><span className="ld-touch-copy">Wait here asks</span> her to wait. Leave together through the garage.</>,
};
function NextTask({ store }: HudStore) {
  const { room, task } = useFields(store, "room", "task");
  return <p role="status"><span>{room}</span>{task}</p>;
}
function Threat({ store, alert, sprinting }: HudStore & { alert: number; sprinting: boolean }) {
  const { direction, running } = useFields(store, "direction", "running");
  const where = direction ?? (alert === 2 ? "very close" : "nearby");
  const advice = alert === 2 ? "Get behind cover" : sprinting || running ? "Stop sprinting" : "Walk quietly";
  return <p className="ld-threat-caption" role="status">{alert === 3 ? "Spotted · Get behind cover" : `Batman ${where} · ${advice}`}</p>;
}
function Fog({ store }: HudStore) {
  const { concealment, seen } = useFields(store, "concealment", "seen");
  return concealment > 0 && !seen ? <p className="ld-gear-status">Fog deployed</p> : null;
}
function Feedback({ store, open }: HudStore & { open: boolean }) {
  const { prompt, seen, message, gadgetReady, kit, reason, watcher, lesson } = useFields(store, "lesson", "prompt", "seen", "message", "gadgetReady", "kit", "reason", "watcher");
  return <>
    {!open && <div className="ld-crosshair" aria-hidden="true" data-ready={!!prompt || undefined} />}
    <div className="ld-feedback">
      {prompt && <p className="ld-target"><kbd>E</kbd>{prompt}</p>}
      {seen ? <p className="ld-message ld-warning" role="status">
        <b>{watcher} sees you: {reason}</b><span>{gadgetReady ? (kit === "fog" ? "Use fog or turn a corner." : "Send a decoy down another hall.") : "Turn a corner to break Batman’s line of sight."}</span>
      </p> : message ? <p className="ld-message" role="status">{message}</p> : lesson && <p className="ld-message ld-lesson" role="status">{LESSONS[lesson]}</p>}
    </div>
  </>;
}
function Stick({ store, stick, ...events }: HudStore & { stick: RefObject<HTMLDivElement> } & Omit<HTMLAttributes<HTMLDivElement>, "className">) {
  const { running } = useFields(store, "running");
  return <div className="ld-stick" ref={stick} aria-hidden="true" data-running={running || undefined} {...events}>
    <div className="ld-stick-base"><span>↑</span><span>←</span><i /><span>→</span><span>↓</span></div>
    <small>{running ? "RUNNING" : "MOVE"}</small>
  </div>;
}
type Press = HudStore & { onClick: () => void };
function SwapButton({ store, onClick }: Press) {
  const { kit, popCharges, fogCharges } = useFields(store, "kit", "popCharges", "fogCharges");
  return <button className="ld-swap" type="button" onClick={onClick} aria-label={kit === "pop" ? "Equip pocket fog" : "Equip flag gun"}>
    <ArrowLeftRight aria-hidden="true" size={17} />
    <span><b>{KIT[kit].name}</b><small>{popCharges} decoys · {fogCharges} fog</small></span><kbd>R</kbd>
  </button>;
}
function CrouchButton({ store, onClick }: Press) {
  const { crouched } = useFields(store, "crouched");
  return <button className="ld-duck ld-secondary-action" type="button" onClick={onClick} aria-pressed={crouched} aria-label="Crouch">
    <ArrowDownToLine aria-hidden="true" size={17}/><span>{crouched ? "Low" : "Crouch"}</span><kbd>C</kbd>
  </button>;
}
/** Appears beside a wall edge on touch screens; held to lean around it. */
function PeekButton({ store, onLean }: HudStore & { onLean: (side: number) => void }) {
  const { peek } = useFields(store, "peek");
  const [held, setHeld] = useState(0);
  const side = held || peek;
  if (!side) return null;
  const release = () => { setHeld(0); onLean(0); };
  return <button className="ld-peek" type="button" aria-label={`Hold to lean ${side < 0 ? "left" : "right"}`} data-side={side < 0 ? "left" : "right"}
    onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setHeld(side); onLean(side); }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <span aria-hidden="true">{side < 0 ? "↖" : "↗"}</span> Lean
  </button>;
}
function LightButton({ store, onClick }: Press) {
  const { torch } = useFields(store, "torch");
  return <button className="ld-light ld-secondary-action" type="button" onClick={onClick} aria-pressed={torch} aria-label="Flashlight">
    <Flashlight aria-hidden="true" size={17}/><span>Light</span><kbd>F</kbd>
  </button>;
}
function GadgetButton({ store, onClick }: Press) {
  const { kit, charges, gadgetReady } = useFields(store, "kit", "charges", "gadgetReady");
  return <button className="ld-pop" type="button" onClick={onClick} aria-disabled={!gadgetReady} data-kit={kit} aria-label={`Use ${KIT[kit].name}, ${charges} remaining`}>
    {kit === "fog" ? <CloudFog aria-hidden="true" size={23} /> : <Crosshair aria-hidden="true" size={23} />}
    <span>{!gadgetReady && charges > 0 ? "Resetting" : KIT[kit].action}</span><small>{charges}</small><kbd>Q</kbd>
  </button>;
}
function UseButton({ store, onClick }: Press) {
  const { prompt } = useFields(store, "prompt");
  return <button className="ld-use" type="button" onClick={onClick} aria-disabled={!prompt}>
    <Hand aria-hidden="true" size={21}/><span>{prompt === "Unlock Cell 09" ? "Unlock" : "Interact"}</span><kbd>E</kbd>
  </button>;
}

type ResultsProps = HudStore & {
  error: boolean; best: number; night: number; onNext: (() => void) | null; audio: boolean; settings: Settings; primary: RefObject<HTMLButtonElement>;
  onSettings: (settings: Settings) => void; onSound: () => void; onBriefing: () => void; onResume: () => void; onRestart: (fresh?: boolean) => void;
};
/** The curtain over the scene: pause, win, capture, timeout and the no-WebGL message. */
function Results({ store, error, best, night, onNext, audio, settings, primary, onSettings, onSound, onBriefing, onResume, onRestart }: ResultsProps) {
  const hud = useFields(store, "phase", "contract", "done", "room", "task", "elapsed", "assisted", "score", "cards", "grade", "timePoints", "stealthPoints", "cardPoints", "gadgetPoints", "basePoints", "spottings", "exposed");
  const { contract } = hud;
  const won = hud.phase === "won", caught = hud.phase === "caught" && !error;
  const checkpoint = contract === "story" && hud.done > 0 && (caught || hud.phase === "timeout");
  return <div className="ld-curtain" data-caught={caught || undefined}>
        <section className="ld-panel" aria-labelledby="ld-result">
          {caught && <div className="ld-result-art"><img src={bustedArt} width="960" height="540" alt="The Joker grins from behind the bars of an Arkham cell while Batman watches from outside" /></div>}
          <div className="ld-result-copy">
            <p className="ld-eyebrow">Night {night} / {levelFor(night).title} / {contract === "story" ? "Standard" : "Blackout"}</p>
            <h1 id="ld-result">{error ? "Scene unavailable" : hud.phase === "paused" ? "Intermission." : won ? "Sweet escape." : hud.phase === "timeout" ? "Lockdown sealed." : "Joker busted."}</h1>
            <p className="ld-result-message">{error ? "The 3D view could not start. Return to the briefing and retry." : hud.phase === "paused" ? "The timer and patrol are paused." : won ? `You got Harley out in ${format(hud.elapsed)}${hud.assisted ? " from a checkpoint" : ""}.${onNext ? ` Night ${night + 1} is open.` : " That was the last night. Arkham will never live it down."}` : checkpoint ? `Your finished tasks are safe. Next: ${hud.task.toLowerCase().replace("cell 09", "Cell 09").replace("harley", "Harley")} in ${hud.room}.` : hud.phase === "timeout" ? "The garage sealed before you reached it. Check Map for the quickest way to each objective." : `Batman caught you at ${format(hud.elapsed)}. Use a decoy to move him or fog to break his line of sight.`}</p>
            {won && <div className="ld-tally">
              <p className="ld-grade" data-grade={hud.grade}><span>Grade</span><b>{hud.grade}</b></p>
              <dl className="ld-parts">
                <div><dt>Time <small>{format(hud.elapsed)}</small></dt><dd>{hud.timePoints}</dd></div>
                <div><dt>Stealth <small>{hud.spottings ? `spotted ${hud.spottings === 1 ? "once" : `${hud.spottings} times`}` : "never spotted"}{hud.exposed > 0 && `, ${hud.exposed} s in sight`}</small></dt><dd>{hud.stealthPoints}</dd></div>
                <div><dt>Calling cards <small>{hud.cards} of 3</small></dt><dd>{hud.cardPoints}</dd></div>
                <div><dt>Unused gadgets</dt><dd>{hud.gadgetPoints}</dd></div>
                {contract === "blackout" && <div><dt>Blackout <small>× 1.5</small></dt><dd>+{hud.score - hud.basePoints}</dd></div>}
              </dl>
              <p className="ld-total"><span>{hud.assisted ? "Checkpoint score, not saved" : "Score"}</span><b>{hud.score}</b>{!hud.assisted && <small>Best {Math.max(best, hud.score)}</small>}</p>
            </div>}
            {hud.phase === "paused" && !error && <ul className="ld-pause-help">
              <li className="ld-touch-copy">Left thumb moves. Drag the scene with your right thumb to look. Push the stick fully forward to sprint, or tap Sprint.</li>
              <li className="ld-key-copy">WASD moves. Click the scene to look with the mouse; dragging and the arrow keys work too.</li>
              <li>Use the key at the front of Cell 09. The intercom sends Batman to the West Ward, twice at most.</li>
              <li>Doors block sight and muffle sound. Crouch to open or close one without a noise; walking into one shoves it open.</li>
              <li className="ld-touch-copy">Tap the gadget name to switch between the flag gun and pocket fog.</li>
              <li>Crouch to move almost silently and hide behind low cover. Lean to look round a corner with only your head showing.</li>
              <li className="ld-key-copy">Q uses your gadget. R switches between the flag gun and pocket fog.</li>
              <li>Harley follows you. <span className="ld-key-copy">Press G</span><span className="ld-touch-copy">Tap Wait here</span> to leave her somewhere safe, and again to call her. She can’t be caught.</li>
              <li>Use Map for directions, and drag or zoom it to look around. When Batman gets close, send a decoy down another hall or drop fog and move around a corner.</li>
            </ul>}
            <button type="button" className="ld-primary" ref={primary} onClick={error ? onBriefing : hud.phase === "paused" ? onResume : won && onNext ? onNext : () => onRestart()}>
              {error ? "Back to briefing" : hud.phase === "paused" ? "Resume" : won ? onNext ? `Play Night ${night + 1}` : "Play again" : checkpoint ? "Retry from checkpoint" : "Retry rescue"}
              {caught && <ArrowRight aria-hidden="true" size={22} />}
            </button>
            {hud.phase === "paused" && !error && <SettingsPanel settings={settings} onChange={onSettings} />}
            <div className="ld-panel-options">
              {won && onNext && <button type="button" onClick={() => onRestart()}><span>Play again</span></button>}
              {!error && <button type="button" onClick={onBriefing}>{caught && <ClipboardList aria-hidden="true" size={16} />}<span>Briefing</span></button>}
              {checkpoint && <button type="button" onClick={() => onRestart(true)}>{caught && <RotateCcw aria-hidden="true" size={16} />}<span>Restart from the beginning</span></button>}
              {!error && <button type="button" aria-pressed={audio} onClick={onSound}>
                {caught && (audio ? <Volume2 aria-hidden="true" size={16} /> : <VolumeX aria-hidden="true" size={16} />)}
                <span>{audio ? "Sound on" : "Sound off"}</span>
              </button>}
              <a href="/#hall">{caught && <LogOut aria-hidden="true" size={16} />}<span>Exit to ENVI</span></a>
            </div>
          </div>
        </section>
      </div>;
}

export default function Mission({ contract, night, audioContext, best, onBriefing, onWin, onNext }: {
  contract: Contract; night: number; audioContext: AudioContext | null; best: number;
  onBriefing: () => void; onWin: (score: number, assisted: boolean) => void; onNext: (() => void) | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), ui = useRef<HTMLDivElement>(null);
  const skipCapture = useRef<HTMLButtonElement>(null), primaryAction = useRef<HTMLButtonElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const game = useRef<Game | null>(null);
  const live = useCallback(() => game.current, []);
  const controls = useRef<Controls | null>(null);
  const state = useRef<ControlState>("playing");
  const movement = useRef({ id: -1, originX: 0, originY: 0, radius: 36 });
  const drag = useRef({ id: -1, x: 0, y: 0 });
  const written = useRef(false);
  const mouseUsed = useRef(false);
  const [store] = useState(() => createStore(view(makeRun(contract, night))));
  const { phase, capturing: shooting, captureStage, seen, threat, distraction } = useFields(store, "phase", "capturing", "captureStage", "seen", "threat", "distraction");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [openMap, setOpenMap] = useState(false);
  const [audio, setAudio] = useState(!!audioContext);
  const [locked, setLocked] = useState(false);
  const [sprinting, setSprinting] = useState(false);
  const [settings, setSettings] = useState(loadSettings);
  const preferences = useRef(settings);
  const planView = useRef<MapHandle>(null);
  // Hints are for someone who has never finished the first night.
  const [teach] = useState(night === 1 && !best);
  const active = phase === "playing" && ready && !error;
  const won = phase === "won";
  const capturing = shooting && !error;
  const caught = phase === "caught" && !error;
  const danger = active && seen;
  const alert = active && !distraction ? (danger ? 3 : threat) : 0;
  state.current = active ? "playing" : capturing ? "capture" : phase === "paused" && !error ? "paused" : "over";
  useEffect(() => {
    const element = canvas.current!;
    let engine: ReturnType<typeof launch> | undefined;
    try {
      engine = launch(element, { contract, night, teach, audio: audioContext }, { onHud: store.set, onReady: () => setReady(true), onLost: () => setError(true) });
      engine.configure(preferences.current);
      game.current = engine;
    } catch { setError(true); }
    const input = createControls(element, {
      game: () => game.current, state: () => state.current, settings: () => preferences.current,
      toggleMap: () => setOpenMap(value => !value), zoomMap: way => planView.current?.zoom(way), onLock: setLocked, onSprint: setSprinting, onCrouch: () => undefined,
    });
    controls.current = input;
    return () => {
      input.dispose();
      controls.current = null;
      if (game.current === engine) game.current = null;
      engine?.dispose();
    };
  }, [contract, night, teach, audioContext, store]);
  useEffect(() => {
    if (ui.current) ui.current.inert = !active;
    if (active) stage.current?.focus({ preventScroll: true });
    else {
      controls.current?.uncapture();
      controls.current?.release();
      movement.current.id = -1;
      stick.current?.removeAttribute("data-dragging");
      stick.current?.style.removeProperty("--dx");
      stick.current?.style.removeProperty("--dy");
      drag.current.id = -1;
      (capturing ? skipCapture.current : primaryAction.current)?.focus({ preventScroll: true });
    }
  }, [active, capturing]);
  useEffect(() => {
    const { assisted, score } = store.get();
    if (!won || written.current) return;
    written.current = true;
    onWin(score, assisted);
  }, [won, onWin, store]);

  function change(next: Settings) {
    preferences.current = next;
    setSettings(next);
    saveSettings(next);
    game.current?.configure(next);
  }
  function resume() {
    // A click on Resume may take the mouse straight back; the browser can refuse, and dragging still works.
    if (mouseUsed.current) controls.current?.capture();
    game.current?.resume();
  }
  function steer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== movement.current.id) return;
    const { originX, originY, radius } = movement.current;
    const x = event.clientX - originX, y = event.clientY - originY;
    const d = Math.hypot(x, y);
    const deadZone = 5;
    const amount = d > deadZone ? Math.min(1, (d - deadZone) / (radius - deadZone)) : 0;
    const dx = d ? x / d * amount : 0, dy = d ? y / d * amount : 0;
    event.currentTarget.style.setProperty("--dx", `${dx * radius}px`);
    event.currentTarget.style.setProperty("--dy", `${dy * radius}px`);
    controls.current?.thumb(dx, -dy);
  }
  function stopSteer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== movement.current.id) return;
    movement.current.id = -1;
    event.currentTarget.removeAttribute("data-dragging");
    event.currentTarget.style.removeProperty("--dx");
    event.currentTarget.style.removeProperty("--dy");
    controls.current?.thumb(0, 0);
  }
  function toggleSound() {
    const enabled = game.current?.sound(!audio) ?? false;
    setAudio(enabled);
    try { localStorage.setItem("envi9-lockdown-muted", enabled ? "0" : "1"); } catch { /* Sound still works this session. */ }
  }
  function restart(fresh = false) {
    written.current = false;
    setOpenMap(false);
    controls.current?.setSprint(false);
    controls.current?.setCrouch(false);
    game.current?.restart(fresh);
  }
  return (
    <main className="ld-game" data-alert={danger || undefined} data-threat={alert || undefined} data-caught={caught || undefined} data-handed={settings.leftHanded ? "left" : undefined}>
      <div className="ld-stage" ref={stage} tabIndex={active ? 0 : -1} aria-label="First-person game. W A S D moves, Shift sprints, C crouches, Z and X lean, arrow keys look, E interacts, Q uses the active gadget, R swaps gadgets, F toggles the flashlight, G tells Harley to wait or follow, M opens the map, plus and minus zoom it.">
        <canvas className="ld-canvas" ref={canvas}
          onPointerDown={event => {
            if (!active || event.button !== 0) return;
            if (locked) { game.current?.fire(); return; }
            if (drag.current.id !== -1) return;
            if (event.pointerType === "mouse") { mouseUsed.current = true; controls.current?.capture(); }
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
      {alert > 0 && <Sense store={store} />}
      <div className="ld-ui" ref={ui}>
        <header className="ld-hud-top">
          <Timer store={store} />
          <Suspicion store={store} />
          <div className="ld-tools">
            <button type="button" onClick={() => setOpenMap(value => !value)} aria-pressed={openMap} aria-label="Floor plan"><MapIcon aria-hidden="true" size={18}/><span>Map</span></button>
            <button type="button" onClick={toggleSound} aria-label={audio ? "Mute game sound" : "Enable game sound"} aria-pressed={audio}>
              {audio ? <Volume2 aria-hidden="true" size={17}/> : <VolumeX aria-hidden="true" size={17}/>}<span>Sound</span>
            </button>
            <button type="button" onClick={() => game.current?.pause()} aria-label="Pause game"><Pause aria-hidden="true" size={18}/><span>Pause</span></button>
          </div>
        </header>
        <Objectives store={store} night={night} />
        <div className="ld-next">
          {contract === "story" && <ObjectivePointer store={store} game={live} />}
          <NextTask store={store} />
        </div>
        {alert > 0 && <Threat store={store} alert={alert} sprinting={sprinting} />}
        <Fog store={store} />
        <Caption store={store} />
        <RoomName store={store} />
        {openMap ? <FloorPlan store={store} game={live} handle={planView} /> : <MiniMap store={store} game={live} />}
        <Feedback store={store} open={openMap} />
        <footer className="ld-input">
          <Stick store={store} stick={stick}
            onPointerDown={event => {
              if (!active || movement.current.id !== -1 || event.button !== 0) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const padding = Math.min(31, rect.width * .24);
              const x = Math.max(padding, Math.min(rect.width - padding, event.clientX - rect.left));
              const y = Math.max(padding, Math.min(rect.height - padding, event.clientY - rect.top));
              movement.current = { id: event.pointerId, originX: rect.left + x, originY: rect.top + y, radius: Math.min(40, rect.width * .31) };
              event.currentTarget.style.setProperty("--origin-x", `${x}px`);
              event.currentTarget.style.setProperty("--origin-y", `${y}px`);
              event.currentTarget.setAttribute("data-dragging", "");
              event.currentTarget.setPointerCapture(event.pointerId);
              steer(event);
            }}
            onPointerMove={steer} onPointerUp={stopSteer} onPointerCancel={stopSteer} onLostPointerCapture={stopSteer} />

          <PeekButton store={store} onLean={side => controls.current?.lean(side)} />
          <div className="ld-desktop">
            <span><b>{locked ? "Mouse captured · Esc pauses" : "Click the scene to look with the mouse"}</b></span>
            <span>WASD move · Shift sprint · C crouch · Z X lean</span>
          </div>
          <div className="ld-actions" aria-label="Game actions">
            <SwapButton store={store} onClick={() => game.current?.swap()} />
            <button className="ld-run ld-secondary-action" type="button" aria-label="Toggle sprint" aria-pressed={sprinting}
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.preventDefault();
                controls.current?.toggleSprint();
              }}
              onClick={event => {
                // Keyboard and assistive activation also work. Pointer taps run on contact, independently of the joystick.
                if (event.detail === 0) controls.current?.toggleSprint();
              }}>
              <Footprints aria-hidden="true" size={17}/><span>{sprinting ? "Sprint on" : "Sprint"}</span>
            </button>
            <CrouchButton store={store} onClick={() => controls.current?.toggleCrouch()} />
            <LightButton store={store} onClick={() => game.current?.flashlight()} />
            <HarleyButton store={store} onClick={() => game.current?.command()} />
            <GadgetButton store={store} onClick={() => game.current?.fire()} />
            <UseButton store={store} onClick={() => game.current?.use()} />
          </div>
        </footer>
      </div>
      {capturing && <section className="ld-capture" data-stage={captureStage ?? undefined} style={{ "--ld-capture-duration": `${CAPTURE_DURATION_MS}ms` } as CSSProperties} aria-label="Batman caught Joker">
        <button className="ld-capture-skip" type="button" ref={skipCapture} onClick={() => game.current?.skipCapture()}>Skip to results <span aria-hidden="true">↗</span></button>
      </section>}
      {!ready && !error && <div className="ld-loading"><p role="status">Opening Arkham’s doors…</p></div>}
      {(ready || error) && !active && !capturing && <Results store={store} error={error} best={best} night={night} onNext={onNext} audio={audio} primary={primaryAction}
        settings={settings} onSettings={change} onSound={toggleSound} onBriefing={onBriefing} onResume={resume} onRestart={restart} />}
    </main>
  );
}
