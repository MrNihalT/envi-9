import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { INTRO_FONTS, INTRO_STYLES } from "./introStyles";
import "../styles/intro-multiverse.css";

interface JokerIntroLoaderProps {
  onReveal: (ready: boolean) => void;
}

/** Each of the 50 styles shows for about this long, rounded to whole display frames (3 at 60 Hz): about 2.5 s for the run. */
const STEP_MS = 50;
/** After the scene is ready, the run waits at most this long for the page to draw smoothly again. */
const QUIET_WAIT_MS = 1200;
/**
 * The mark's zoom-in during the style run: [run progress, scale, tilt in degrees]. It starts small and tilted (the
 * original intro's arrival), reaches full size a quarter of the way in, then keeps pushing in through 110% and 117%
 * to 125% on the last style. Even spacing keeps the motion steady.
 */
const ZOOM_PATH: readonly (readonly [number, number, number])[] = [[0, .86, -5], [.25, 1, 0], [.5, 1.1, 0], [.75, 1.17, 0], [1, 1.25, 0]];
function zoomAt(progress: number) {
  let i = 1;
  while (i < ZOOM_PATH.length - 1 && progress > ZOOM_PATH[i][0]) i++;
  const [p0, s0, t0] = ZOOM_PATH[i - 1], [p1, s1, t1] = ZOOM_PATH[i];
  const k = Math.min(1, Math.max(0, (progress - p0) / (p1 - p0)));
  return `scale(${(s0 + (s1 - s0) * k).toFixed(4)}) rotate(${(t0 + (t1 - t0) * k).toFixed(3)}deg)`;
}
/** A beat on the closing card before the curtain lifts. */
const SETTLE_MS = 80;
/** The styles wait this long at most for their fonts (about 45 KB, preloaded by index.html). */
const FONT_WAIT_MS = 400;
/** Start the run anyway if the 3D scene has not reported ready by then (a very slow device or a failure). */
const LIMIT_MS = 15000;
/**
 * The style run closes the intro after this long even if styles remain: on a device too slow to draw the
 * planned frames (about 3 s on a healthy screen) it would otherwise hold the page for tens of seconds.
 */
const RUN_LIMIT_MS = 6000;

/**
 * Opening curtain. The ENVI 9 card holds while the 3D asylum loads (AsylumScene sends "envi9-scene-ready" once
 * its first textured frame is on screen). The scene's setup keeps the main thread and the GPU too busy for an
 * even animation, so the 50 design styles (components/introStyles.ts) play only after it, each for the same
 * time, then the curtain lifts on the Arkham card.
 */
export function JokerIntroLoader({ onReveal }: JokerIntroLoaderProps) {
  const reducedMotion = useReducedMotion() === true;
  const [visible, setVisible] = useState(true);
  const [blocking, setBlocking] = useState(true);
  const [fontsReady, setFontsReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(() => document.documentElement.dataset.envi9SceneReady === "true");
  /** -1: the opening card, shown while the 3D scene loads; 0–49: a style; 50: the closing card. */
  const [step, setStep] = useState(-1);
  const compositionRef = useRef<HTMLDivElement>(null);
  const finished = useRef(false);
  // The parent may pass a new callback on every render; keep the sequence from restarting when it does.
  const revealRef = useRef(onReveal);
  useEffect(() => { revealRef.current = onReveal; }, [onReveal]);
  const skipRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const lenis = useLenis();

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    delete document.documentElement.dataset.envi9IntroRun;
    document.documentElement.dataset.envi9IntroDone = "true";
    window.dispatchEvent(new Event("envi9-intro-done"));
    revealRef.current(true);
    setVisible(false);
  }, []);

  useEffect(() => { if (reducedMotion) finish(); }, [finish, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    const fonts = document.fonts ? Promise.allSettled(INTRO_FONTS.map(font => document.fonts.load(font, "ENVI9"))) : Promise.resolve();
    const wait = new Promise(resolve => setTimeout(resolve, FONT_WAIT_MS));
    void Promise.race([fonts, wait]).then(() => { if (!cancelled) setFontsReady(true); });
    return () => { cancelled = true; };
  }, [reducedMotion]);

  useEffect(() => {
    if (sceneReady) return;
    const ready = () => setSceneReady(true);
    window.addEventListener("envi9-scene-ready", ready);
    const limit = window.setTimeout(ready, LIMIT_MS);
    return () => {
      window.removeEventListener("envi9-scene-ready", ready);
      clearTimeout(limit);
    };
  }, [sceneReady]);

  // The run: every style gets the same number of display frames. It starts once the page draws smoothly after the scene's setup
  // (three quick frames in a row, or after QUIET_WAIT_MS). If the page stalls during the run, the style on screen
  // simply stays longer and the schedule continues from there; delayed styles are never rushed to catch up.
  useEffect(() => {
    if (reducedMotion || !fontsReady || !sceneReady || finished.current) return;
    let index = -1;
    let timer = 0;
    let previous = 0, quiet = 0, waitStart = 0, frameMs = 1000 / 60, perStyle = 4, shown = 0, runStart = 0;
    const recent: number[] = [];
    let frame = requestAnimationFrame(function tick(now) {
      if (index < 0) {
        waitStart ||= now;
        const delta = previous ? now - previous : Infinity;
        previous = now;
        if (Number.isFinite(delta)) { recent.push(delta); if (recent.length > 8) recent.shift(); }
        if (delta < 40) { quiet += 1; frameMs = quiet === 1 ? delta : Math.min(frameMs, delta); } else quiet = 0;
        if (quiet < 3 && now - waitStart < QUIET_WAIT_MS) { frame = requestAnimationFrame(tick); return; }
        // Never found three quick frames in a row: the device is slow, so pace by its typical (median) recent
        // frame rather than assuming 60 Hz, which would triple the run.
        if (quiet < 3 && recent.length) frameMs = [...recent].sort((a, b) => a - b)[recent.length >> 1];
        // Every style lasts the same whole number of display frames: 4 at 60 Hz (67 ms), 7 at 120 Hz.
        perStyle = Math.max(1, Math.round(STEP_MS / Math.min(34, Math.max(6, frameMs))));
        shown = perStyle;
        runStart = now;
        // AsylumScene holds its idle redraws while this is set, so they do not cost the run a frame.
        document.documentElement.dataset.envi9IntroRun = "true";
      }
      if (++shown > perStyle) {
        shown = 1;
        index += 1;
        const next = index;
        // flushSync commits each step in its own frame; batched updates would merge two steps into one.
        flushSync(() => setStep(next));
      }
      // The zoom-in runs with the style changes, frame for frame: it starts on the first style and lands on the
      // last, so a stall pauses both together. This loop is the only owner of the composition's transform.
      const progress = Math.min(1, (index * perStyle + shown) / (INTRO_STYLES.length * perStyle));
      if (compositionRef.current) compositionRef.current.style.transform = zoomAt(progress);
      if (index < INTRO_STYLES.length && now - runStart < RUN_LIMIT_MS) { frame = requestAnimationFrame(tick); return; }
      timer = window.setTimeout(finish, SETTLE_MS);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      delete document.documentElement.dataset.envi9IntroRun;
    };
  }, [finish, fontsReady, reducedMotion, sceneReady]);

  useEffect(() => {
    if (!blocking) return;
    const page = document.querySelector<HTMLElement>(".envi9");
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    page?.setAttribute("inert", "");
    page?.setAttribute("aria-busy", "true");
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      page?.removeAttribute("inert");
      page?.removeAttribute("aria-busy");
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [blocking, lenis]);

  const style = step >= 0 && step < INTRO_STYLES.length ? INTRO_STYLES[step] : null;

  return <AnimatePresence onExitComplete={() => {
    setBlocking(false);
    if (returnFocus.current) requestAnimationFrame(() => document.getElementById("main")?.focus());
  }}>
    {visible && <m.div className={`intro-overlay multiverse-intro${step < 0 ? " multiverse-waiting" : ""}`} aria-label="ENVI 9 introduction" initial={false} exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0 }}>
      <span className="multiverse-status" role="status">Entering ENVI 9</span>
      <div className="multiverse-stage" aria-hidden="true">
        <div className={`multiverse-frame ${style ? `mv-s-${style.id}` : "multiverse-frame--arkham"}`}>
          <div ref={compositionRef} className="multiverse-composition">
            <span className="multiverse-caption">Department of Computer Science presents</span>
            <div className="multiverse-mark">
              <img src="/images/brand/Logo-intro.webp" alt="" width="520" height="520" decoding="sync" />
              <img className="mv-pixel" src="/images/brand/Logo-pixel.png" alt="" width="44" height="44" />
            </div>
            <div className="multiverse-title"><span>E</span><span>N</span><span>V</span><span>I</span><span className="mv-gap" /><em>9</em></div>
            <span className="multiverse-edition">The ninth edition</span>
          </div>
          {style && <span className="multiverse-style"><b>{String(step + 1).padStart(2, "0")}/{INTRO_STYLES.length}</b>{style.name}</span>}
        </div>
      </div>
      <span className="multiverse-wait" aria-hidden="true">Opening the gates</span>
      <button ref={skipRef} className="multiverse-skip" type="button" onClick={() => { returnFocus.current = document.activeElement === skipRef.current; finish(); }}>Skip intro <span aria-hidden="true">↗</span></button>
    </m.div>}
  </AnimatePresence>;
}
