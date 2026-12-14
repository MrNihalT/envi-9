import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createCaper, snapshot } from "./caperEngine";
import { makeMission, makeRun, NAMES, type Mode } from "./caperModel";
import { drawCover } from "./chaseArt";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "./game.css";

const MODES: Mode[] = ["theatre", "arcade", "daily"];
const STORAGE = "envi9-caper-scores-v1";
type RecordLine = { points: number; seconds: number };
type Board = Record<string, RecordLine[]>;
const MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
  ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
};
function readBoard(): Board {
  try { return JSON.parse(localStorage.getItem(STORAGE) || "{}") ?? {}; } catch { return {}; }
}
function record(key: string, row: RecordLine) {
  const board = readBoard();
  const rows = [...(board[key] || []), row].sort((a, b) => b.points - a.points || a.seconds - b.seconds).slice(0, 5);
  const days = Object.keys(board).filter(id => id.startsWith("daily-") && id !== key).sort().reverse();
  days.slice(13).forEach(id => delete board[id]);
  board[key] = rows;
  try { localStorage.setItem(STORAGE, JSON.stringify(board)); } catch { /* Scores still work for this visit. */ }
  return rows;
}

export function JokerGame({ onExit }: { onExit(): void }) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createCaper> | null>(null);
  const keys = useRef(new Set<string>());
  const touch = useRef<number | null>(null);
  const recorded = useRef(false);
  const sessionDate = useRef(new Date());
  const [mode, setMode] = useState<Mode>("theatre");
  const mission = useMemo(() => makeMission(mode, sessionDate.current), [mode]);
  const [hud, setHud] = useState(() => snapshot(makeRun(makeMission("theatre"))));
  const [board, setBoard] = useState(readBoard);
  const [error, setError] = useState(false);
  const [share, setShare] = useState(false);
  const active = hud.phase === "playing" && !error;
  const menu = hud.phase === "title";
  const rankings = board[mission.key] || [];

  useEffect(() => () => {
    const current = engine.current;
    engine.current = null;
    current?.dispose();
  }, []);
  useEffect(() => {
    if (!active) {
      keys.current.clear();
      touch.current = null;
      const stick = root.current?.querySelector<HTMLElement>(".jg-stick");
      stick?.style.removeProperty("--dx");
      stick?.style.removeProperty("--dz");
    }
    root.current?.querySelectorAll<HTMLElement>(".jg-live").forEach(el => { el.inert = !active; });
    if (active) viewport.current?.focus({ preventScroll: true });
    else root.current?.querySelector<HTMLElement>("[data-primary]")?.focus({ preventScroll: true });
  }, [active, hud.phase, error]);
  useEffect(() => {
    if (cover.current) drawCover(cover.current);
  }, [menu]);
  useEffect(() => {
    if (!hud.result || recorded.current) return;
    recorded.current = true;
    const rows = record(mission.key, { points: hud.result.total, seconds: Math.round(hud.elapsed * 10) / 10 });
    setBoard(previous => ({ ...previous, [mission.key]: rows }));
  }, [hud.result, hud.elapsed, mission.key]);

  function start() {
    if (!canvas.current) return;
    try {
      engine.current ??= createCaper(canvas.current, mission, setHud, () => setError(true));
      recorded.current = false;
      setShare(false);
      engine.current.start(mission);
    } catch { setError(true); }
  }
  function briefing() {
    setShare(false);
    setHud(snapshot(makeRun(mission)));
  }
  function keyboardMove() {
    if (touch.current !== null) return;
    let x = 0, z = 0;
    for (const key of keys.current) { x += MOVES[key][0]; z += MOVES[key][1]; }
    engine.current?.setMove({ x: Math.sign(x), z: Math.sign(z) });
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "Tab") {
      const buttons = [...root.current!.querySelectorAll<HTMLElement>("button:enabled, [tabindex='0'], textarea")]
        .filter(el => !el.closest("[inert]") && el.getClientRects().length);
      if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1)?.focus(); }
      if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0]?.focus(); }
      return;
    }
    if (key === "Escape" || key === "p") {
      event.preventDefault();
      if (event.repeat) return;
      if (active) engine.current?.pause();
      else if (hud.phase === "paused" && !error) engine.current?.resume();
      else if (key === "Escape") onExit();
      return;
    }
    if (!active || event.metaKey || event.ctrlKey || event.altKey) return;
    if (MOVES[key]) { event.preventDefault(); keys.current.add(key); keyboardMove(); }
    if ((key === "e" || key === "q") && !event.repeat) {
      event.preventDefault();
      if (key === "e") engine.current?.interact(); else engine.current?.smoke();
    }
  }
  function onKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (keys.current.delete(key)) keyboardMove();
  }
  function steer(event: PointerEvent<HTMLDivElement>) {
    if (touch.current !== event.pointerId) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const z = event.clientY - box.top - box.height / 2;
    const distance = Math.hypot(x, z);
    const size = Math.min(box.width, box.height) * .29;
    const divisor = Math.max(size, distance);
    event.currentTarget.style.setProperty("--dx", `${x / divisor * size}px`);
    event.currentTarget.style.setProperty("--dz", `${z / divisor * size}px`);
    engine.current?.setMove(distance < 7 ? { x: 0, z: 0 } : { x: x / divisor, z: z / divisor });
  }
  function stopSteer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== touch.current) return;
    touch.current = null;
    event.currentTarget.style.removeProperty("--dx");
    event.currentTarget.style.removeProperty("--dz");
    keyboardMove();
  }

  const outcome = hud.result;
  const objectives = [
    ["Pass", hud.pass], ["Prop", hud.prop], ["Plant", hud.planted], ["Getaway", hud.phase === "won"],
  ] as const;
  const shareText = outcome ? `I scored ${outcome.total} in Joker’s Last Laugh · ${mission.label} · ${hud.elapsed.toFixed(1)}s · ${hud.cards}/3 cards. Beat my run in the ENVI Archive room.` : "";

  return (
    <div ref={root} className="joker-game" role="dialog" aria-modal="true" aria-label="Joker's Last Laugh: The Backstage Job" onKeyDown={onKeyDown} onKeyUp={onKeyUp} data-phase={hud.phase} data-lenis-prevent>
      <header className="jg-topbar">
        <div className="jg-brand"><span>ENVI ARCHIVE</span><strong>The Backstage Job</strong></div>
        <div className="jg-tools">
          {active && <button type="button" onClick={() => engine.current?.pause()} aria-label="Pause game">Ⅱ</button>}
          <button type="button" onClick={onExit} aria-label="Exit game">✕</button>
        </div>
      </header>

      <div className="jg-arena jg-live">
        <aside className="jg-case">
          <span className="jg-eyebrow">THE JOB</span>
          <h2>{mission.label}</h2>
          <ol className="jg-checklist">
            {objectives.map(([name, done]) => <li key={name} data-done={done || undefined}><span aria-hidden="true">{done ? "✓" : "◇"}</span>{name}<span className="jg-sr">{done ? " complete" : " pending"}</span></li>)}
          </ol>
          <p>Calling cards <strong>{hud.cards} / 3</strong></p>
          <p>{hud.lights ? `Lights dimmed · ${hud.lights}s` : "Dim the lights to shorten sightlines."}</p>
        </aside>
        <div className="jg-field">
          <div className="jg-dashboard">
            <strong className="jg-clock" data-danger={hud.time < 15 || undefined}>{hud.time}<small>s</small></strong>
            <div className="jg-alarm" data-danger={hud.seen || undefined}>
              <span>{hud.seen ? "SPOTTED" : "SUSPICION"}</span>
              <div role="meter" aria-label="Suspicion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.alert}><i style={{ transform: `scaleX(${hud.alert / 100})` }} /></div>
            </div>
            <span className="jg-cards" aria-label={`${hud.cards} of 3 calling cards`}>♠ {hud.cards}/3</span>
          </div>
          <div className="jg-stage" ref={viewport} tabIndex={active ? 0 : -1} aria-label="3D stealth map. Move with WASD or arrow keys. E interacts, Q drops smoke.">
            <canvas className="jg-canvas" ref={canvas} aria-hidden="true" />
          </div>
          <div className="jg-mission-strip" aria-label="Mission objectives">{objectives.map(([name, done]) => <span key={name} data-done={done || undefined}>{done ? "✓" : "◇"} {name}</span>)}</div>
          <div className="jg-prompt" data-danger={hud.seen || undefined}>{hud.action}<i style={{ transform: `scaleX(${hud.progress})` }} /></div>
        </div>
        <aside className="jg-case jg-case-right">
          <span className="jg-eyebrow">FIELD NOTES</span>
          <h2>Watch the cones.</h2>
          <p>Walls break sight. The alert meter clears once you’re out of view.</p>
          <p>Stay still and unseen while finishing an action. Smoke conceals the spot where you drop it.</p>
          <p className="jg-keyline">WASD / ↑ ← ↓ → Move<br />E Interact · Q Smoke</p>
        </aside>
      </div>

      <div className="jg-controls jg-live">
        <div className="jg-stick" aria-hidden="true"
          onPointerDown={event => {
            if (!active || touch.current !== null || event.button !== 0) return;
            touch.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            steer(event);
          }} onPointerMove={steer} onPointerUp={stopSteer} onPointerCancel={stopSteer} onLostPointerCapture={stopSteer}>
          <span className="jg-stick-up">↑</span><span className="jg-stick-left">←</span><i /><span className="jg-stick-right">→</span><span className="jg-stick-down">↓</span>
        </div>
        <p className="jg-keyline">WASD / ARROWS<br />MOVE</p>
        <div className="jg-actions">
          <button type="button" onClick={() => engine.current?.smoke()} disabled={!hud.charges || hud.smoke}><strong>Smoke</strong><small>Q · {hud.charges} LEFT</small></button>
          <button type="button" onClick={() => engine.current?.interact()} disabled={!hud.canAct}><strong>Interact</strong><small>E</small></button>
        </div>
      </div>

      {!active && <div className="jg-curtain">
        <section className={menu && !error ? "jg-panel jg-cover" : "jg-panel"} aria-labelledby="jg-title">
          {menu && !error && <div className="jg-cover-art"><canvas ref={cover} role="img" aria-label="Comic illustration of Joker and Batman in Gotham." /></div>}
          <div className="jg-panel-copy">
            <p className="jg-eyebrow">{error ? "Graphics unavailable" : menu ? "Joker’s Last Laugh" : mission.label}</p>
            <h1 id="jg-title">{error ? "Curtain down." : menu ? <>The Backstage<br /><em>Job</em></> : hud.phase === "paused" ? "Intermission." : outcome ? "What a finale!" : hud.phase === "late" ? "Show’s over." : "Busted."}</h1>
            {error ? <p>The 3D scene couldn’t open. Return to the archive and try again.</p> : menu ? <>
              <p>Steal a backstage pass, pick up the confetti bomb, and plant it at the stage mark. Break Batman’s line of sight and reach the getaway to set off the finale.</p>
              <div className="jg-modes" role="group" aria-label="Choose a mission">
                {MODES.map(value => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{NAMES[value]}</button>)}
              </div>
              <p className="jg-mode-note">{mode === "daily" ? `Same layout for everyone today · ${mission.label.slice(8)} UTC` : mode === "arcade" ? "Faster patrol and an extra security camera." : "Start here. One patrol and one security camera."} <b>{mission.limit}s</b></p>
              <p className="jg-how">WASD or arrows to move, E to interact, Q for smoke. On mobile, use the stick and action buttons.</p>
            </> : outcome ? <>
              <p>Batman missed the punchline. You escaped in <b>{hud.elapsed.toFixed(1)}s</b>.</p>
              <div className="jg-score"><strong>{outcome.total}</strong><span>POINTS</span></div>
              <dl className="jg-breakdown"><div><dt>Time</dt><dd>{outcome.speed}</dd></div><div><dt>Stealth</dt><dd>{outcome.stealth}</dd></div><div><dt>Cards</dt><dd>{outcome.cards}</dd></div><div><dt>Tricks</dt><dd>{outcome.tricks}</dd></div></dl>
            </> : <p>{hud.phase === "paused" ? "Your patrols and timer are paused." : hud.phase === "late" ? "You ran out of time before reaching the getaway." : "Batman caught you. Use cover and finish actions when the patrol looks away."}</p>}

            {!error && (menu || outcome) && rankings.length > 0 && <details className="jg-rankings"><summary>Local scores · Best {rankings[0].points}</summary><ol>{rankings.map((row, index) => <li key={index}><b>{row.points}</b> points · {row.seconds.toFixed(1)}s</li>)}</ol></details>}
            <div className="jg-menu-actions">
              <button type="button" className="jg-primary" data-primary onClick={error ? onExit : hud.phase === "paused" ? () => engine.current?.resume() : start}>{error ? "Return to the archive" : menu ? "Start the job ↗" : hud.phase === "paused" ? "Resume ↗" : "Run it again ↗"}</button>
              {!menu && !error && <button type="button" onClick={briefing}>Choose mission</button>}
              {outcome && <button type="button" aria-expanded={share} onClick={() => setShare(value => !value)}>Share score</button>}
            </div>
            {share && outcome && <label className="jg-share">Copy your result<textarea readOnly value={shareText} onFocus={event => event.currentTarget.select()} /></label>}
          </div>
        </section>
      </div>}
      <span className="jg-sr" role="status">{active ? hud.seen ? "Spotted" : hud.planted ? "Confetti bomb planted" : "" : hud.phase === "caught" ? "Batman caught you" : hud.phase === "won" ? "Mission complete" : ""}</span>
    </div>
  );
}
