import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createChaseEngine, snapshot, type ChaseAction, type ChaseEngine } from "./chaseEngine";
import { ACTS, makeChase } from "./chaseModel";
import { drawCover } from "./chaseArt";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "./game.css";

const BEST_KEY = "envi9-midnight-getaway-best";
const initial = snapshot(makeChase());
function readBest() { try { return Math.max(0, Number(localStorage.getItem(BEST_KEY)) || 0); } catch { return 0; } }

/** React owns menus and a 10 Hz HUD. Canvas owns art; the engine owns gameplay. */
export function JokerGame({ onExit }: { onExit(): void }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), cover = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ChaseEngine | null>(null);
  const [hud, setHud] = useState(initial);
  const [muted, setMuted] = useState(true);
  const [best, setBest] = useState(readBest);
  const [error, setError] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const active = hud.phase === "playing", over = hud.phase === "won" || hud.phase === "caught";
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>(".jg-arena, .jg-bottom").forEach(element => { element.inert = !active; });
  }, [active]);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update); return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    try { engine.current = createChaseEngine(canvas.current!, setHud, matchMedia("(prefers-reduced-motion: reduce)").matches); }
    catch { setError(true); }
    return () => { engine.current?.dispose(); engine.current = null; };
  }, []);
  useEffect(() => { engine.current?.setReduced(reduced); }, [reduced]);
  useEffect(() => { if (cover.current) drawCover(cover.current); }, [hud.phase]);
  useEffect(() => { root.current?.querySelector<HTMLElement>(active ? ".jg-canvas" : "[data-autofocus]")?.focus({ preventScroll: true }); }, [active, hud.phase, error]);
  useEffect(() => {
    if (!over) return;
    setBest(previous => {
      const next = Math.max(previous, hud.score);
      try { localStorage.setItem(BEST_KEY, String(next)); } catch { /* Storage may be blocked. */ }
      return next;
    });
  }, [over, hud.score]);
  const action = (value: ChaseAction) => engine.current?.action(value);
  const toggleSound = () => { engine.current?.setMuted(!muted); setMuted(!muted); };
  function keyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Tab") {
      const targets = [...root.current!.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')].filter(el => el.getClientRects().length > 0 && !el.closest("[inert]"));
      const first = targets[0], last = targets.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault(); if (active) engine.current?.pause(); else if (hud.phase === "paused") engine.current?.resume(); else onExit(); return;
    }
    if ((e.target instanceof HTMLButtonElement && [" ", "Enter"].includes(e.key)) || e.altKey || e.ctrlKey || e.metaKey) return;
    const keys: Record<string, ChaseAction> = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "jump", w: "jump", " ": "jump", x: "decoy" };
    const selected = keys[e.key] ?? keys[e.key.toLowerCase()];
    if (selected && active) { e.preventDefault(); if (!e.repeat) action(selected); }
    if (e.key.toLowerCase() === "p") { e.preventDefault(); if (active) engine.current?.pause(); else engine.current?.resume(); }
  }
  const start = () => engine.current?.start();
  return <div className="joker-game" ref={root} role="dialog" aria-modal="true" aria-label="Joker's Last Laugh: Midnight Getaway" onKeyDown={keyDown} data-reduced={reduced || undefined} data-phase={hud.phase} data-lenis-prevent>
    <div className="jg-print" aria-hidden="true"><span>THE CLOWN<br />PRINCE<br />OF CRIME.</span><span>THE CITY<br />NEVER<br />LAUGHS.</span></div>
    <header className="jg-topbar">
      <div className="jg-brand"><span>ENVI / SECRET ISSUE 09</span><strong>Midnight getaway</strong></div>
      <div className="jg-tools">
        <button type="button" onClick={toggleSound} aria-label={muted ? "Turn game sound on" : "Mute game sound"} aria-pressed={!muted}>{muted ? "Sound off" : "Sound on"}</button>
        {active && <button type="button" onClick={() => engine.current?.pause()} aria-label="Pause game">Ⅱ</button>}
        <button type="button" onClick={onExit} aria-label="Exit game">✕</button>
      </div>
    </header>
    <main className="jg-arena">
      <aside className="jg-margin jg-margin-left" aria-hidden="true"><span>01 / THE PLAN</span><h2>Steal the<br />spotlight.</h2><p>A pocket full of cards.<br />A city full of rooftops.<br />One uninvited guest.</p><b>HA<br />HA<br />HA!</b></aside>
      <div className="jg-playfield">
        <div className="jg-dashboard">
          <div><span>Calling cards</span><strong>♠ {hud.cards.toString().padStart(2, "0")}</strong></div>
          <div><span>To escape</span><strong>{hud.seconds}<small>s</small></strong></div>
          <div><span>Score</span><strong>{hud.score.toString().padStart(4, "0")}</strong></div>
        </div>
        <div className="jg-stage">
          <canvas className="jg-canvas" ref={canvas} tabIndex={active ? 0 : -1} aria-label="Rooftop chase. Left and right arrows or A and D change lanes. Space or up arrow jumps. X drops a decoy. Escape pauses." />
          <div className="jg-chapter" aria-hidden="true">CHAPTER {hud.act + 1} / {ACTS[hud.act]}</div>
          <p className="jg-caption" aria-live="off">{hud.message || (hud.gap < 28 ? "BATMAN IS CLOSE. Drop a decoy!" : "Follow the cards. Watch the rooftops.")}</p>
        </div>
        <div className="jg-pursuit" data-danger={hud.gap < 28 || undefined}>
          <span>Batman <b>{hud.gap < 28 ? "CLOSING IN" : "ON YOUR TRAIL"}</b></span>
          <div role="meter" aria-label="Distance from Batman" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hud.gap}><i style={{ transform: `scaleX(${hud.gap / 100})` }} /></div>
        </div>
      </div>
      <aside className="jg-margin jg-margin-right" aria-hidden="true"><span>02 / THE PROBLEM</span><h2>He doesn't<br />get the joke.</h2><p>Vents & gaps? Jump.<br />Tall signs? Switch lanes.<br />Too close? Send a decoy.</p><div className="jg-bat-mark">◢◆◣</div><p className="jg-keys">← → / A D · MOVE<br />↑ / SPACE · JUMP<br />X · DECOY<br />ESC · PAUSE</p></aside>
    </main>
    <footer className="jg-bottom">
      <div className="jg-inputs">
        <button type="button" aria-label="Move left" onClick={() => action("left")}>←</button>
        <button type="button" aria-label="Move right" onClick={() => action("right")}>→</button>
        <button type="button" className="jg-jump" onClick={() => action("jump")}><strong>Jump</strong><small>↑ / SPACE</small></button>
        <button type="button" className="jg-decoy" disabled={hud.cooldown > 0} onClick={() => action("decoy")}><strong>{hud.cooldown > 0 ? `${hud.cooldown}s` : "Decoy"}</strong><small>{hud.cooldown > 0 ? "RECHARGING" : "X / POOF!"}</small></button>
      </div>
      <p>Swipe sideways to move · Swipe up to jump · Or use the buttons</p>
    </footer>
    {(!active || error) && <div className="jg-curtain">
      <section className={`jg-panel ${hud.phase === "title" ? "jg-cover" : ""}`} aria-labelledby="jg-heading">
        {hud.phase === "title" && <div className="jg-cover-art"><canvas ref={cover} role="img" aria-label="Original comic illustration of a grinning Joker in a purple suit with Batman watching from the Gotham rooftops." /></div>}
        <div className="jg-panel-copy">
          <p className="jg-eyebrow">{error ? "A missing page" : hud.phase === "title" ? "You found the secret issue." : hud.phase === "paused" ? "A break in the action" : hud.phase === "won" ? "Gotham's most unwanted encore" : "The Dark Knight catches up"}</p>
          <h1 id="jg-heading">{error ? <>The ink<br /><em>won't load.</em></> : hud.phase === "title" ? <>Joker's<br /><em>Last Laugh.</em></> : hud.phase === "paused" ? <>Hold that<br /><em>thought.</em></> : hud.phase === "won" ? <>The last laugh<br /><em>is yours.</em></> : <>The joke's<br /><em>over.</em></>}</h1>
          <p className="jg-deck">{error ? "This browser couldn't open the game canvas. You can still return to the archive." : hud.phase === "title" ? "MIDNIGHT GETAWAY / A ONE-MINUTE CAPER" : hud.phase === "paused" ? "Even a criminal mastermind needs an intermission." : hud.phase === "won" ? "You slipped into the night. Batman won't find that funny." : "Back to Arkham. Try a different escape route?"}</p>
          {hud.phase === "title" && !error && <><p className="jg-premise">You're Joker. Collect your calling cards across Gotham, stay ahead of Batman, and reach the getaway in <b>60 seconds</b>. If he catches you, the show's over.</p><ol className="jg-rules"><li><b>Switch lanes.</b> Follow the cards; each one scores 100.</li><li><b>Jump vents & gaps.</b> Go around tall signs.</li><li><b>Send a decoy.</b> Gain breathing room, every 12 seconds.</li></ol><p className="jg-control-note">Swipe or tap on mobile. Arrows / A D, Space & X on keyboard.</p></>}
          {over && <dl className="jg-results"><div><dt>Your score</dt><dd>{hud.score}</dd></div><div><dt>Cards</dt><dd>{hud.cards}</dd></div><div><dt>Personal best</dt><dd>{best}</dd></div></dl>}
          <div className="jg-actions">
            {!error && <button type="button" className="jg-primary" data-autofocus onClick={hud.phase === "paused" ? () => engine.current?.resume() : start}>{hud.phase === "title" ? "Let's make an exit ↗" : hud.phase === "paused" ? "Back to the chase ↗" : "One more bad idea ↗"}</button>}
            {hud.phase === "paused" && <button type="button" className="jg-link" onClick={start}>Restart run</button>}
            <button type="button" className="jg-link" data-autofocus={error || undefined} onClick={onExit}>Return to the archive</button>
          </div>
          <p className="jg-colophon">ENVI 09 · AN UNOFFICIAL FAN MINI-GAME · PLAY IN BROWSER</p>
        </div>
      </section>
    </div>}
    <p className="jg-sr" role="status">{hud.phase === "caught" ? "Batman caught you. Game over." : hud.phase === "won" ? "You escaped Gotham. You win!" : hud.phase === "paused" ? "Game paused." : ""}</p>
  </div>;
}
