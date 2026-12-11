import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Play } from "lucide-react";
import { useLenis } from "lenis/react";

interface JokerIntroLoaderProps {
  onReveal: (ready: boolean) => void;
}

/** Opening curtain: prepare the scene behind the logo, then wait for the visitor to enter. */
export function JokerIntroLoader({ onReveal }: JokerIntroLoaderProps) {
  const reducedMotion = useReducedMotion() === true;
  const [visible, setVisible] = useState(true);
  const [blocking, setBlocking] = useState(true);
  const [ready, setReady] = useState(false);
  const finished = useRef(false);
  const playButton = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onReveal(true);
    setVisible(false);
  }, [onReveal]);

  useEffect(() => {
    if (finished.current) return;
    const imageReady = Promise.allSettled(["/logo/Logo-fast.webp"].map(src => {
      const image = new Image();
      image.src = src;
      return image.decode();
    }));
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let sceneReadyListener: (() => void) | undefined;
    const sceneReady = new Promise<void>(resolve => {
      if (document.documentElement.dataset.envi9SceneReady === "true") resolve();
      else {
        sceneReadyListener = () => resolve();
        window.addEventListener("envi9-scene-ready", sceneReadyListener, { once: true });
      }
    });
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 1050); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 2200); });
    let cancelled = false;

    Promise.all([minimum, Promise.race([Promise.allSettled([imageReady, fontsReady, sceneReady]), limit])])
      .then(() => { if (!cancelled) setReady(true); });

    return () => {
      cancelled = true;
      clearTimeout(minimumTimer);
      clearTimeout(limitTimer);
      if (sceneReadyListener) window.removeEventListener("envi9-scene-ready", sceneReadyListener);
    };
  }, []);

  useEffect(() => { if (ready) playButton.current?.focus({ preventScroll: true }); }, [ready]);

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

  return <AnimatePresence onExitComplete={() => setBlocking(false)}>
    {visible && <motion.div className="intro-overlay" role="dialog" aria-modal="true" aria-label="Enter ENVI 9" initial={false} exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: reducedMotion ? 0 : .42, ease: [.76, 0, .24, 1] }}>
      <div className="intro-logo">
        <img className="intro-envi-logo" src="/logo/Logo-fast.webp" alt="" width="900" height="900" />
        <button ref={playButton} type="button" className="intro-play" onClick={finish} disabled={!ready}><Play size={18} fill="currentColor" aria-hidden="true" />{ready ? "Play" : "Preparing…"}</button>
      </div>
    </motion.div>}
  </AnimatePresence>;
}
