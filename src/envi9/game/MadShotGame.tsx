import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createJokerGame, type FeedbackEvent, type Hud, type JokerGame as Engine, type Phase, type Results } from "./engine";
import { GAME_CONFIG, SHOTGUN } from "./config";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "@fontsource/space-mono/latin-700.css";
import "./mad-shot.css";

type Feedback = FeedbackEvent & { id: number };
const MUTE_KEY = "envi9-joker-muted";
const initialHud: Hud = { score: 0, seconds: GAME_CONFIG.roundDuration / 1000, lives: GAME_CONFIG.startingLives, combo: 0, multiplier: 1, level: 1, warning: false, weapon: "pistol", shells: SHOTGUN.shells, refill: 0 };

/** "Joker's Last Laugh": the hidden arcade game. React owns screens and HUD; the engine owns the scene. */
export function MadShotGame({ onExit }: { onExit(): void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [phase, setPhase] = useState<Phase>("title");
  const [hud, setHud] = useState<Hud>(initialHud);
  const [results, setResults] = useState<Results | null>(null);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [quip, setQuip] = useState<{ id: number; text: string } | null>(null);
  const [hurt, setHurt] = useState(0);
  const [edges, setEdges] = useState({ left: false, right: false });
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch { return false; } });
  const [coarse] = useState(() => matchMedia("(pointer: coarse)").matches);
  const [portrait] = useState(() => matchMedia("(orientation: portrait)").matches);
  const fireRef = useRef<HTMLButtonElement>(null);
  const [reducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let id = 0;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => { const t = window.setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const engine = createJokerGame(canvas, {
      onPhase: setPhase,
      onHud: setHud,
      onResults: setResults,
      onOffscreen: (left, right) => setEdges({ left, right }),
      onReticle(x, y, onTarget, spread) {
        const reticle = reticleRef.current;
        if (!reticle) return;
        reticle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        reticle.dataset.target = onTarget ? "on" : "off";
        if (spread > 0) { reticle.dataset.spread = ""; reticle.style.setProperty("--jg-spread", `${Math.round(spread)}px`); }
        else delete reticle.dataset.spread;
      },
      onFeedback(event) {
        if (event.type === "quip") {
          const quipId = ++id;
          setQuip({ id: quipId, text: event.text });
          later(() => setQuip(current => (current?.id === quipId ? null : current)), 1800);
          return;
        }
        if (event.type === "lifeLost") { setHurt(value => value + 1); return; }
        const item = { ...event, id: ++id };
        setFeedback(list => [...list.slice(-10), item]);
        later(() => setFeedback(list => list.filter(entry => entry.id !== item.id)), 750);
      },
    }, { reducedMotion });
    engine.setMuted(muted);
    engineRef.current = engine;
    if (import.meta.env.DEV) (window as unknown as { __jokerGame?: Engine }).__jokerGame = engine;
    return () => {
      timers.forEach(clearTimeout);
      engine.dispose();
      engineRef.current = null;
      if (import.meta.env.DEV) delete (window as unknown as { __jokerGame?: Engine }).__jokerGame;
    };
    // The engine is created once per mount; mute changes are pushed separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  useEffect(() => {
    engineRef.current?.setMuted(muted);
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch { /* storage may be blocked */ }
  }, [muted]);

  // Move focus to the primary action of each screen.
  useEffect(() => {
    const selector = phase === "playing" ? ".jg-canvas" : "[data-autofocus]";
    rootRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [phase]);

  const start = useCallback(() => { setResults(null); setFeedback([]); engineRef.current?.startRound(); }, []);
  const pause = useCallback(() => engineRef.current?.pause(), []);
  const resume = useCallback(() => engineRef.current?.resume(), []);
  const exit = useCallback(() => { engineRef.current?.button(); onExit(); }, [onExit]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (phase === "playing") pause(); else if (phase === "paused") resume(); else exit();
      return;
    }
    if ((event.key === "p" || event.key === "P") && (phase === "playing" || phase === "paused")) { event.preventDefault(); if (phase === "playing") pause(); else resume(); return; }
    if (event.key === "m" || event.key === "M") { setMuted(value => !value); return; }
    // Keep Tab inside the game while it is open.
    if (event.key === "Tab") {
      const focusable = [...rootRef.current!.querySelectorAll<HTMLElement>("button:not([disabled]), [tabindex='0']")].filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  };

  const soundButton = (
    <button type="button" className="jg-icon" aria-pressed={!muted} onClick={() => setMuted(value => !value)} aria-label={muted ? "Turn sound on" : "Turn sound off"}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" />{muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}</svg>
    </button>
  );

  return (
    <div ref={rootRef} className="joker-game" data-phase={phase} data-reduced={reducedMotion ? "" : undefined} role="dialog" aria-modal="true" aria-label="Joker's Last Laugh, a hidden arcade game" onKeyDown={onKeyDown}>
      <canvas ref={canvasRef} className="jg-canvas" tabIndex={0} aria-label="Gotham backstreet. Aim with the mouse, touch or arrow keys; shoot with a click, a tap or Space." />
      <div className="jg-grain" aria-hidden="true" />
      {hurt > 0 && <div key={hurt} className="jg-hurt" aria-hidden="true" />}

      {phase !== "title" && (
        <div className="jg-hud" aria-live="off">
          <div className="jg-score"><span>Score</span><strong>{hud.score.toLocaleString("en-IN")}</strong><em>Wave {hud.level}</em></div>
          <div className="jg-timer" data-warning={hud.warning ? "" : undefined}><strong>{hud.seconds}</strong><span>sec</span></div>
          <div className="jg-controls">
            <div className="jg-lives" aria-label={`${hud.lives} of ${GAME_CONFIG.startingLives} lives left`}>
              {Array.from({ length: GAME_CONFIG.startingLives }, (_, i) => <span key={i} data-lost={i >= hud.lives ? "" : undefined}>♥</span>)}
            </div>
            {soundButton}
            <button type="button" className="jg-icon" onClick={phase === "paused" ? resume : pause} aria-label={phase === "paused" ? "Resume" : "Pause"} disabled={phase !== "playing" && phase !== "paused"}>{phase === "paused" ? "▶" : "❚❚"}</button>
            {/* Kept in place while paused (the pause card has its own Exit) so the other buttons never shift. */}
            <button type="button" className="jg-icon jg-exit" onClick={exit} aria-label="Exit game" style={phase === "playing" || phase === "ending" ? undefined : { visibility: "hidden" }}>✕</button>
          </div>
          <button type="button" className="jg-weapon" data-coarse={coarse ? "" : undefined} aria-pressed={hud.weapon === "shotgun"} disabled={phase !== "playing" || (hud.shells === 0 && hud.weapon === "pistol")}
            onPointerDown={event => { if (event.pointerType === "touch") event.preventDefault(); }}
            onClick={() => engineRef.current?.toggleWeapon()}
            aria-label={`Shotgun, ${hud.shells} of ${SHOTGUN.shells} shells${hud.refill ? `, next shell in ${hud.refill} seconds` : ""}. ${hud.weapon === "shotgun" ? "In hand; press to switch back to the pistol." : "Press to switch."}`}>
            <span className="jg-weapon-name">Shotgun{!coarse && <kbd>Q</kbd>}</span>
            <span className="jg-shells" aria-hidden="true">{Array.from({ length: SHOTGUN.shells }, (_, i) => <i key={i} data-spent={i >= hud.shells ? "" : undefined} />)}</span>
            <span className="jg-refill" aria-hidden="true">{hud.refill ? `+1 in ${hud.refill}s` : "Full"}</span>
          </button>
          {hud.combo >= 2 && <div key={hud.multiplier} className="jg-combo" data-level={hud.multiplier}><strong>{hud.combo} HIT COMBO</strong>{hud.multiplier > 1 && <span>×{hud.multiplier}</span>}</div>}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{phase === "playing" ? `Score ${hud.score}. ${hud.lives} lives. ${hud.weapon === "shotgun" ? "Shotgun" : "Pistol"} in hand, ${hud.shells} shells.` : ""}</p>

      {phase === "playing" && <div ref={reticleRef} className="jg-reticle" aria-hidden="true"><i /></div>}
      {phase !== "playing" && <div ref={reticleRef} hidden />}

      <div className="jg-fx" aria-hidden="true">
        {feedback.map(item => {
          if (item.type === "burst") return <span key={item.id} className="jg-burst" data-big={item.big ? "" : undefined} style={{ left: item.x, top: item.y }}>{item.text}</span>;
          if (item.type === "popup") return <span key={item.id} className="jg-popup" style={{ left: item.x, top: item.y }}>{item.text}</span>;
          if (item.type === "tooSlow") return <span key={item.id} className="jg-slow" style={{ left: item.x, top: item.y }}>TOO SLOW!</span>;
          if (item.type === "miss") return <span key={item.id} className="jg-miss" style={{ left: item.x, top: item.y }} />;
          if (item.type === "blast") return <span key={item.id} className="jg-blast" style={{ left: item.x, top: item.y, width: item.r * 2, height: item.r * 2 }} />;
          return null;
        })}
      </div>
      {quip && <p key={quip.id} className="jg-quip" role="status">{quip.text}</p>}

      {phase === "playing" && edges.left && <span className="jg-edge" data-side="left" aria-hidden="true">◀ !</span>}
      {phase === "playing" && edges.right && <span className="jg-edge" data-side="right" aria-hidden="true">! ▶</span>}

      {coarse && phase === "playing" && (
        <button
          ref={fireRef}
          type="button"
          className="jg-fire"
          onPointerDown={event => { event.preventDefault(); fireRef.current?.setAttribute("data-pressed", ""); engineRef.current?.fire(); }}
          onPointerUp={() => fireRef.current?.removeAttribute("data-pressed")}
          onPointerCancel={() => fireRef.current?.removeAttribute("data-pressed")}
          onPointerLeave={() => fireRef.current?.removeAttribute("data-pressed")}
          onClick={event => { if (event.detail === 0) engineRef.current?.fire(); }}
          data-weapon={hud.weapon}
        >{hud.weapon === "shotgun" ? "BLAST" : "FIRE"}</button>
      )}

      {phase === "title" && (
        <section className="jg-panel jg-title" aria-labelledby="jg-title">
          <p className="jg-kicker">A secret from the ENVI archive</p>
          <h2 id="jg-title"><span>Joker's</span> <span>Last Laugh</span></h2>
          <p className="jg-sub">Gotham is having a bad day.</p>
          <blockquote className="jg-bubble">HAHAHAHA! Let's see who's brave enough to show their face!</blockquote>
          <ul className="jg-howto">
            <li>{coarse ? <><b>Tap</b> a goon to shoot, or <b>drag</b> to aim and hit FIRE.</> : <><b>Move</b> to aim, <b>click</b> to shoot. Keyboard: arrows + Space.</>}</li>
            <li>Hit goons <b>before they duck</b> behind the cars. A <b>!</b> means they're about to run.</li>
            <li>Every one that gets away costs a <b>♥</b>. Streaks multiply your score.</li>
            <li>{coarse ? <>The <b>shotgun</b> button swaps guns</> : <><b>Q</b> or <b>right-click</b> for the <b>shotgun</b></>}: {SHOTGUN.shells} shells, each blast takes down up to {SHOTGUN.maxKills} goons in the ring. One shell back every {SHOTGUN.refillEvery / 1000} s.</li>
          </ul>
          {coarse && portrait && <p className="jg-tip">Built for portrait. Turn your phone sideways for a wider street.</p>}
          <div className="jg-actions">
            <button type="button" className="jg-start" data-autofocus onClick={start}><span>Start game</span></button>
            {soundButton}
            <button type="button" className="jg-ghost" onClick={exit}>Exit</button>
          </div>
        </section>
      )}

      {phase === "paused" && (
        <section className="jg-panel jg-pause" aria-labelledby="jg-paused">
          <h2 id="jg-paused">Paused</h2>
          <p className="jg-sub">The goons are holding their breath.</p>
          <div className="jg-actions jg-stack">
            <button type="button" className="jg-start" data-autofocus onClick={resume}><span>Resume</span></button>
            <button type="button" className="jg-ghost" onClick={start}>Restart</button>
            <button type="button" className="jg-ghost" onClick={exit}>Exit</button>
          </div>
        </section>
      )}

      {phase === "over" && results && (
        <section className="jg-panel jg-over" aria-labelledby="jg-final">
          <p className="jg-kicker">{results.won ? "Curtain call" : "Out of lives"}</p>
          <h2 id="jg-final">{results.won ? "HAHAHA!" : "Tough crowd."}</h2>
          <p className="jg-final-score"><span>Final score</span><strong>{results.score.toLocaleString("en-IN")}</strong>{results.newBest && <em>New best!</em>}</p>
          <dl className="jg-stats">
            <div><dt>Best combo</dt><dd>{results.bestCombo}</dd></div>
            <div><dt>Targets hit</dt><dd>{results.hits}</dd></div>
            <div><dt>Accuracy</dt><dd>{results.accuracy}%</dd></div>
            <div><dt>Got away</dt><dd>{results.escaped}</dd></div>
            <div><dt>Your best</dt><dd>{results.best.toLocaleString("en-IN")}</dd></div>
          </dl>
          <div className="jg-actions">
            <button type="button" className="jg-start" data-autofocus onClick={start}><span>Play again</span></button>
            <button type="button" className="jg-ghost" onClick={exit}>Exit to ENVI</button>
          </div>
        </section>
      )}

    </div>
  );
}
