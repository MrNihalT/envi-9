import { lazy, Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ExploreFestLink } from "../components/ExploreFestLink";
import { createJokerGame, type FeedbackEvent, type Hud, type JokerGame as Engine, type Phase, type Results } from "./engine";
import { GAME_CONFIG, WEAPONS, WAVES } from "./config";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "@fontsource/space-mono/latin-700.css";
import "./mad-shot.css";
import { GameOverScene } from "../scoreboard/scene/GameOverScene";
import { MostWanted } from "../scoreboard/scene/MostWanted";
import { useGameSession } from "../scoreboard/useGameSession";
import { CARDS_ENABLED } from "../scoreboard/features";

/** Attribution for the Sketchfab gun models in public/envi9/models/guns (CC BY requires a visible credit). */
const GUN_CREDITS = [
  { title: "Revolver Navy Colt 1851 Silver", author: "Johan Pindeville", source: "https://sketchfab.com/3d-models/revolver-navy-colt-1851-silver-c254bb8ee01a4d9db9e6bbdc652d6c11", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Shotgun", author: "Jonathan Steylaerts", source: "https://sketchfab.com/3d-models/shotgun-bec49e6f99e347cbb60e6390b2c4202c", license: "CC BY-NC 4.0", licenseUrl: "https://creativecommons.org/licenses/by-nc/4.0/" },
  { title: "SMG_90", author: "TORI106", source: "https://sketchfab.com/3d-models/smg-90-3b5371ff0db24407ab592997e5038ad3", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Sniper", author: "DJMaesen", source: "https://sketchfab.com/3d-models/sniper-cdefd833b4b5407ba32c53c9e7f50cae", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  { title: "Game Ready PBR Grenade Launcher GL-06", author: "Leo_Newman", source: "https://sketchfab.com/3d-models/game-ready-pbr-grenade-launcher-gl-06-c06031637904402c85179bfce8b73e28", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
];

// A returning player's certificate, opened from the title-screen leaderboard; loads only when asked for.
const CardModal = lazy(() => import("../scoreboard/card/CardModal").then((module) => ({ default: module.CardModal })));

type Feedback = FeedbackEvent & { id: number };
const MUTE_KEY = "envi9-joker-muted";
const LONGEST_LOAD = 10_000;
const initialHud: Hud = {
  score: 0,
  lives: GAME_CONFIG.startingLives,
  combo: 0,
  multiplier: 1,
  level: 1,
  down: 0,
  total: WAVES[0].roster.length,
  weapon: "pistol",
  loaded: 8,
  reserve: 48,
  reload: 0,
  cover: "Open",
  street: WAVES[0].title,
  durability: 0,
  capacity: 0,
  warning: "",
  banner: "",
  running: false,
  scope: false,
  focus: 1,
};

/** One line under the weapon's name: how this gun behaves. */
const WEAPON_HINT: Partial<Record<keyof typeof WEAPONS, string>> = {
  burst: "⚡ Wild Chain",
  sniper: "Hold · slow-mo",
  grenade: "3 s fuse",
};

/**
 * The thumb layout (◀ ▶ in the corners, weapon / reload / cover beside them): any touch screen, or a window too
 * narrow or short for the desktop HUD. Live, so it follows rotation, resizing and a browser's device emulator.
 */
const TOUCH_LAYOUT = "(pointer: coarse), (any-pointer: coarse), (hover: none), (max-width: 760px), (max-height: 480px)";
function useTouchLayout() {
  const [touch, setTouch] = useState(() => matchMedia(TOUCH_LAYOUT).matches);
  useEffect(() => {
    const query = matchMedia(TOUCH_LAYOUT);
    const update = () => setTouch(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return touch;
}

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
  const [menu, setMenu] = useState<"main" | "settings" | "restart" | "leaderboard">("main");
  const [shownCard, setShownCard] = useState<string | null>(null);
  const cardOpenerRef = useRef<HTMLElement | null>(null);
  const boardPanelRef = useRef<HTMLElement>(null);
  // The certificate window covers the leaderboard panel; nothing behind it is reachable until it closes.
  useEffect(() => {
    if (boardPanelRef.current) boardPanelRef.current.inert = shownCard !== null;
  }, [shownCard]);
  // Scoreboard: a fresh session token for every round.
  const { session, begin: beginSession, finish: finishSession } = useGameSession();
  const [contrast, setContrast] = useState(false);
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const coarse = useTouchLayout();
  const [portrait] = useState(() => matchMedia("(orientation: portrait)").matches);
  /** When each touch arrow went down, so a quick tap (dash between covers) can be told from a hold (peek). */
  const arrowAt = useRef({ "-1": 0, "1": 0 });
  const [reducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  /** Set when the browser cannot start WebGL (disabled, blocked or unsupported); the game shows a notice instead. */
  const [unsupported, setUnsupported] = useState(false);
  /** The title's Start button waits for the models, but never longer than this: the game can be played without them. */
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), LONGEST_LOAD);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let id = 0;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };
    let engine: Engine;
    try {
      engine = createJokerGame(
        canvas,
        {
          onPhase(next) {
            setPhase(next);
            // Freeze the duration the moment the run ends, not when the results card appears.
            if (next === "ending" || next === "over") finishSession();
          },
          onReady: () => setReady(true),
          onHud: setHud,
          onResults: setResults,
          onReticle(x, y, onTarget, spread) {
            const reticle = reticleRef.current;
            if (!reticle) return;
            reticle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            reticle.dataset.target = onTarget ? "on" : "off";
            if (spread > 0) {
              reticle.dataset.spread = "";
              reticle.style.setProperty("--jg-spread", `${Math.round(spread)}px`);
            } else delete reticle.dataset.spread;
          },
          onFeedback(event) {
            if (event.type === "quip") {
              const quipId = ++id;
              setQuip({ id: quipId, text: event.text });
              later(() => setQuip((current) => (current?.id === quipId ? null : current)), 1800);
              return;
            }
            if (event.type === "lifeLost") {
              setHurt((value) => value + 1);
              return;
            }
            const item = { ...event, id: ++id };
            setFeedback((list) => [...list.slice(-10), item]);
            later(() => setFeedback((list) => list.filter((entry) => entry.id !== item.id)), 750);
          },
        },
        { reducedMotion },
      );
    } catch (error) {
      if (import.meta.env.DEV) console.info("Joker game: WebGL is unavailable.", error);
      setUnsupported(true);
      return () => timers.forEach(clearTimeout);
    }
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
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch {
      /* storage may be blocked */
    }
  }, [muted]);

  // Move focus to the primary action of each screen.
  useEffect(() => {
    const selector = phase === "playing" ? ".jg-canvas" : "[data-autofocus]";
    rootRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [phase, menu, ready]);

  const start = useCallback(() => {
    setMenu("main");
    setResults(null);
    setFeedback([]);
    setQuip(null);
    engineRef.current?.startRound();
    // Every round, including restarts and "Play again", gets its own token; the old one is discarded.
    beginSession();
  }, [beginSession]);
  const pause = useCallback(() => engineRef.current?.pause(), []);
  const resume = useCallback(() => {
    setMenu("main");
    engineRef.current?.resume();
  }, []);
  const exit = useCallback(() => {
    engineRef.current?.button();
    onExit();
  }, [onExit]);

  if (unsupported)
    return (
      <div
        className="joker-game"
        data-phase="over"
        role="dialog"
        aria-modal="true"
        aria-label="Joker's Last Laugh, a hidden arcade game"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onExit();
          }
        }}
      >
        <section className="jg-panel jg-over" aria-labelledby="jg-unsupported">
          <p className="jg-kicker">Lights out</p>
          <h2 id="jg-unsupported">No stage tonight.</h2>
          <p className="jg-sub">
            This browser can't draw the 3D street (WebGL is turned off or unavailable). Try another browser or turn on hardware
            acceleration.
          </p>
          <div className="jg-actions">
            <button type="button" className="jg-start" autoFocus onClick={onExit}>
              <span>Exit to ENVI</span>
            </button>
          </div>
        </section>
      </div>
    );

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // Typing in the score form must not trigger game shortcuts (M mutes, Escape exits).
    const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
    if (typing && event.key !== "Tab") return;
    // Browser shortcuts such as Ctrl+P are not the game's.
    if ((event.ctrlKey || event.altKey || event.metaKey) && event.key !== "Tab") return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (menu !== "main") {
        setMenu("main");
        return;
      }
      if (phase === "playing") pause();
      else if (phase === "paused") resume();
      else exit();
      return;
    }
    if ((event.key === "p" || event.key === "P") && (phase === "playing" || phase === "paused")) {
      event.preventDefault();
      if (phase === "playing") pause();
      else resume();
      return;
    }
    if (event.key === "m" || event.key === "M") {
      setMuted((value) => !value);
      return;
    }
    // Keep Tab inside the game while it is open.
    if (event.key === "Tab") {
      const focusable = [...rootRef.current!.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href], [tabindex='0']")].filter(
        (el) => (el.offsetParent !== null || el === document.activeElement) && !el.closest("[inert]"),
      );
      if (!focusable.length) return;
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const soundButton = (
    <button
      type="button"
      className="jg-icon"
      aria-pressed={!muted}
      onClick={() => setMuted((value) => !value)}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
      </svg>
    </button>
  );

  return (
    <div
      ref={rootRef}
      className="joker-game"
      data-contrast={contrast ? "" : undefined}
      data-phase={phase}
      data-touch={coarse ? "" : undefined}
      data-reduced={reducedMotion ? "" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Joker's Last Laugh, a hidden arcade game"
      onKeyDown={onKeyDown}
    >
      <canvas
        ref={canvasRef}
        className="jg-canvas"
        tabIndex={0}
        aria-label="Gotham backstreet. Aim with the mouse, touch or arrow keys; shoot with a click, a tap or F (hold for the Long Laugh's scope). Space toggles cover; hold C to stay down."
      />
      <div className="jg-grain" aria-hidden="true" />
      {hurt > 0 && <div key={hurt} className="jg-hurt" aria-hidden="true" />}
      {phase === "playing" && hud.scope && (
        <div className="jg-scope" aria-hidden="true">
          <span>Slow-mo · let go to fire</span>
          <i>
            <b style={{ transform: `scaleX(${hud.focus})` }} />
          </i>
        </div>
      )}

      {phase === "playing" && (
        <div className="jg-hud" aria-live="off">
          <div className="jg-score">
            <span>Score</span>
            <strong>{hud.score.toLocaleString("en-IN")}</strong>
            <em>
              ×{hud.multiplier} · {hud.combo} hits
            </em>
            <span className="jg-chaos">
              Chaos{" "}
              <i
                style={{
                  transform:
                    "scaleX(" + (hud.combo ? (((hud.combo - 1) % GAME_CONFIG.rewardEvery) + 1) / GAME_CONFIG.rewardEvery : 0) + ")",
                }}
              />
            </span>
          </div>
          <div className="jg-timer">
            <strong>Wave {String(hud.level).padStart(2, "0")}</strong>
            <span>
              {hud.down} / {hud.total} cleared
            </span>
          </div>
          {phase === "playing" && (hud.warning || hud.banner) && (
            <div role="status" key={hud.warning || hud.banner} className="jg-banner" data-threat={!!hud.warning}>
              {hud.warning || hud.banner}
            </div>
          )}
          <div className="jg-controls">
            <div className="jg-lives" aria-label={`${hud.lives} of ${GAME_CONFIG.startingLives} lives left`}>
              {Array.from({ length: GAME_CONFIG.startingLives }, (_, i) => (
                <span key={i} data-lost={i >= hud.lives ? "" : undefined}>
                  ♥
                </span>
              ))}
            </div>
            {soundButton}
            <button type="button" className="jg-icon" onClick={pause} aria-label="Pause">
              ❚❚
            </button>
            <button type="button" className="jg-icon jg-exit" onClick={exit} aria-label="Exit game">
              ✕
            </button>
          </div>
          <div className="jg-rack" data-touch={coarse}>
            <button
              type="button"
              className="jg-weapon"
              disabled={!!hud.reload || hud.running}
              onClick={() => engineRef.current?.toggleWeapon()}
              aria-label={"Switch weapon, " + WEAPONS[hud.weapon].name}
            >
              <span className="jg-weapon-name">
                {WEAPONS[hud.weapon].name}
                {!coarse && <kbd>Q</kbd>}
              </span>
              {WEAPON_HINT[hud.weapon] && (
                <span className="jg-wild" data-type={hud.weapon}>
                  {WEAPON_HINT[hud.weapon]}
                </span>
              )}
              <strong>
                {hud.loaded} <small>/ {hud.reserve}</small>
              </strong>
              <span className="jg-shells" data-type={hud.weapon} aria-hidden="true">
                {Array.from({ length: WEAPONS[hud.weapon].capacity }, (_, i) => (
                  <i key={i} data-spent={i >= hud.loaded ? "" : undefined} />
                ))}
              </span>
            </button>
            <button className="jg-load" disabled={hud.running || !!hud.reload} onClick={() => engineRef.current?.reload()}>
              {hud.reload ? "Loading " + (hud.reload / 10).toFixed(1) : "Reload" + (coarse ? "" : "  R")}
            </button>
          </div>
          {phase === "playing" && (
            <>
              <button
                className="jg-cover"
                aria-label={"Toggle cover, " + hud.cover + ", " + hud.durability + " of " + hud.capacity + " hits left"}
                onClick={() => engineRef.current?.cover()}
              >
                {!hud.durability
                  ? "Broken"
                  : hud.cover === "Open"
                    ? "Cover"
                    : hud.cover === "Exposed"
                      ? "Peeking"
                      : "In cover · " + hud.cover}
                {!coarse && <kbd>Space</kbd>}
                <span className="jg-integrity" aria-hidden="true">
                  {Array.from({ length: hud.capacity }, (_, i) => (
                    <i key={i} data-gone={i >= hud.durability} />
                  ))}
                </span>
              </button>
              {coarse &&
                ([-1, 1] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    className="jg-arrow"
                    data-side={dir < 0 ? "left" : "right"}
                    aria-label={dir < 0 ? "Move left (hold in cover to peek)" : "Move right (hold in cover to peek)"}
                    onPointerDown={(event) => {
                      event.preventDefault();
                      event.currentTarget.setPointerCapture(event.pointerId);
                      event.currentTarget.dataset.pressed = "";
                      arrowAt.current[dir] = performance.now();
                      engineRef.current?.arrowDown(dir);
                    }}
                    onPointerUp={(event) => {
                      delete event.currentTarget.dataset.pressed;
                      engineRef.current?.arrowUp(dir, performance.now() - arrowAt.current[dir] < 260);
                    }}
                    onLostPointerCapture={(event) => {
                      delete event.currentTarget.dataset.pressed;
                      engineRef.current?.arrowUp(dir, false);
                    }}
                    onClick={(event) => {
                      if (event.detail === 0) engineRef.current?.move(dir, true);
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={dir < 0 ? "M15 4 7 12l8 8" : "m9 4 8 8-8 8"} />
                    </svg>
                  </button>
                ))}
            </>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {phase === "playing"
          ? `Wave ${hud.level}. Score ${hud.score}. ${hud.lives} lives. ${WEAPONS[hud.weapon].name}, ${hud.loaded} loaded, ${hud.reserve} reserve. ${hud.cover}.`
          : ""}
      </p>

      {phase === "playing" && (
        <div ref={reticleRef} className="jg-reticle" aria-hidden="true">
          <i />
        </div>
      )}
      {phase !== "playing" && <div ref={reticleRef} hidden />}

      <div className="jg-fx" aria-hidden="true">
        {feedback.map((item) => {
          if (item.type === "burst")
            return (
              <span key={item.id} className="jg-burst" data-big={item.big ? "" : undefined} style={{ left: item.x, top: item.y }}>
                {item.text}
              </span>
            );
          if (item.type === "popup")
            return (
              <span key={item.id} className="jg-popup" style={{ left: item.x, top: item.y }}>
                {item.text}
              </span>
            );
          if (item.type === "miss") return <span key={item.id} className="jg-miss" style={{ left: item.x, top: item.y }} />;
          if (item.type === "blast")
            return <span key={item.id} className="jg-blast" style={{ left: item.x, top: item.y, width: item.r * 2, height: item.r * 2 }} />;
          return null;
        })}
      </div>
      {quip && (
        <p key={quip.id} className="jg-quip" role="status">
          {quip.text}
        </p>
      )}

      {menu === "settings" && (
        <section className="jg-panel" aria-label="Game settings">
          <h2>Settings</h2>
          <div className="jg-actions jg-stack">
            <button className="jg-start" data-autofocus onClick={() => setMenu("main")}>
              <span>Back</span>
            </button>
            <button className="jg-ghost" aria-pressed={!muted} onClick={() => setMuted((v) => !v)}>
              Sound {muted ? "off" : "on"}
            </button>
            <button className="jg-ghost" aria-pressed={contrast} onClick={() => setContrast((v) => !v)}>
              Bold sight {contrast ? "on" : "off"}
            </button>
          </div>
          <div className="jg-credits">
            <h3>3D gun credits</h3>
            <ul>
              {GUN_CREDITS.map((credit) => (
                <li key={credit.title}>
                  <a href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a> by {credit.author} ·{" "}
                  <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
                </li>
              ))}
            </ul>
            <p>Resized and simplified for the game.</p>
          </div>
        </section>
      )}
      {phase === "title" && menu === "main" && (
        <section className="jg-panel jg-title" aria-labelledby="jg-title">
          <p className="jg-kicker">Mad Shot · ENVI 9 Arcade</p>
          <h2 id="jg-title">
            <span>Joker's</span> <span>Last Laugh</span>
          </h2>
          <p className="jg-sub">Endless survival · Three lives</p>
          <blockquote className="jg-bubble">“The sirens? That’s my cue.”</blockquote>
          <ul className="jg-howto">
            <li>
              {coarse ? (
                <>
                  Tap the street to shoot. Drag to aim, then tap.
                </>
              ) : (
                <>
                  <b>Click</b> to shoot. Keyboard players can aim with arrows and fire with <b>F</b>.
                </>
              )}
            </li>
            <li>
              Clear the street. Police arrive in wave 3. When you see <b>!</b>, {coarse ? "tap Cover" : "press Space or hold C"} to duck. Cover breaks
              under fire.
            </li>
            <li>
              {coarse ? (
                "◀ ▶ move between covers. In cover, hold an arrow to peek."
              ) : (
                <>
                  <b>A / D</b> move or peek. <b>Shift</b> sprints to the next cover. <b>P</b> pauses.
                </>
              )}
            </li>
            <li>
              {coarse ? (
                "Tap the weapon to switch."
              ) : (
                <>
                  <b>Q</b> cycles weapons. <b>R</b> reloads.
                </>
              )}{" "}
              The Jester chains hits. The Long Laugh scopes in slow motion while held. Gag Grenades blow 3 s after landing.
            </li>
          </ul>
          {coarse && portrait && <p className="jg-tip">Turn sideways for a wider street.</p>}
          <div className="jg-actions">
            <button type="button" className="jg-start" data-autofocus disabled={!ready} onClick={start}>
              <span>{ready ? "Start game" : "Loading…"}</span>
            </button>
            <button type="button" className="jg-ghost" onClick={() => setMenu("leaderboard")}>
              Leaderboard
            </button>
            <button className="jg-ghost" onClick={() => setMenu("settings")}>
              Settings
            </button>
            <button type="button" className="jg-ghost" onClick={exit}>
              Exit
            </button>
          </div>
          {/* Short screens: inside the playbill, under the menu (CSS shows one of the two). */}
          <ExploreFestLink className="xf-inpanel" />
        </section>
      )}
      {phase === "title" && menu === "main" && <ExploreFestLink className="xf-float" />}

      {menu === "leaderboard" && (
        <section ref={boardPanelRef} className="jg-panel sb-board-panel" aria-label="Leaderboard">
          <p className="jg-kicker">Mad Shot · ENVI 9 Scoreboard</p>
          <MostWanted
            standalone
            hint="Play a run, then throw your calling card to join the board."
            onOpenCard={
              CARDS_ENABLED
                ? (id, opener) => {
                    cardOpenerRef.current = opener;
                    setShownCard(id);
                  }
                : undefined
            }
          />
          <div className="jg-actions">
            <button type="button" className="jg-start" data-autofocus onClick={() => setMenu("main")}>
              <span>Back</span>
            </button>
          </div>
        </section>
      )}

      {menu === "restart" && (
        <section className="jg-panel" aria-label="Confirm restart">
          <h2>Start over?</h2>
          <p className="jg-sub">Your current run will end.</p>
          <div className="jg-actions">
            <button className="jg-start" data-autofocus onClick={() => setMenu("main")}>
              <span>Cancel</span>
            </button>
            <button className="jg-ghost" onClick={start}>
              Restart
            </button>
          </div>
        </section>
      )}
      {phase === "paused" && menu === "main" && (
        <section className="jg-panel jg-pause" aria-labelledby="jg-paused">
          <h2 id="jg-paused">Paused</h2>
          <p className="jg-sub">
            Wave {hud.level} · {hud.street}
          </p>
          <div className="jg-actions jg-stack">
            <button type="button" className="jg-start" data-autofocus onClick={resume}>
              <span>Resume</span>
            </button>
            <button type="button" className="jg-ghost" onClick={() => setMenu("restart")}>
              Restart
            </button>
            <button className="jg-ghost" onClick={() => setMenu("settings")}>
              Settings
            </button>
            <button type="button" className="jg-ghost" onClick={exit}>
              Exit
            </button>
          </div>
        </section>
      )}

      {phase === "over" && results && (
        <GameOverScene
          key={session.id}
          results={results}
          outOf={hud.lives ? "Out of ammunition" : "Out of lives"}
          session={session}
          muted={muted}
          onToggleMute={() => setMuted((value) => !value)}
          reducedMotion={reducedMotion}
          onPlayAgain={start}
          onExit={exit}
        />
      )}
      {shownCard && menu === "leaderboard" && (
        <Suspense fallback={null}>
          <CardModal
            cardId={shownCard}
            onClose={() => {
              setShownCard(null);
              setTimeout(() => cardOpenerRef.current?.focus({ preventScroll: true }), 30);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
