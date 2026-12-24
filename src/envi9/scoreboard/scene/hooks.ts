import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export type Fit = "roomy" | "snug" | "tight" | "keyboard";

/**
 * Sizes the scene to the visual viewport (so an open on-screen keyboard shrinks it instead of covering it) and
 * reports how much height there is, so the layout drops decoration before it ever tightens controls.
 */
export function useViewportFit(ref: RefObject<HTMLElement>) {
  const [fit, setFit] = useState<Fit>("roomy");
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const viewport = window.visualViewport;
    let frame = 0;
    const apply = () => {
      frame = 0;
      const height = viewport ? viewport.height : window.innerHeight;
      element.style.setProperty("--go-vh", `${Math.round(height)}px`);
      element.style.setProperty("--go-vt", `${Math.round(viewport ? viewport.offsetTop : 0)}px`);
      setFit(height < 340 ? "keyboard" : height < 480 ? "tight" : height < 660 ? "snug" : "roomy");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref]);
  return fit;
}

/** True once `value` has stayed true for `delay` ms; false immediately when it turns false. */
export function useSettled(value: boolean, delay: number) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    if (!value) {
      setSettled(false);
      return;
    }
    const timer = window.setTimeout(() => setSettled(true), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return value && settled;
}

/**
 * Owns the scene's timers and Web Animations: everything is cancelled on unmount and paused while the tab is
 * hidden.
 */
export function useFx() {
  const timers = useRef(new Set<number>());
  const animations = useRef(new Set<Animation>());
  const alive = useRef(true);
  const [hidden, setHidden] = useState(() => document.hidden);

  useEffect(() => {
    alive.current = true;
    const timerSet = timers.current;
    const animationSet = animations.current;
    const visibility = () => {
      setHidden(document.hidden);
      animationSet.forEach((animation) => (document.hidden ? animation.pause() : animation.play()));
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      alive.current = false;
      document.removeEventListener("visibilitychange", visibility);
      timerSet.forEach((timer) => window.clearTimeout(timer));
      timerSet.clear();
      animationSet.forEach((animation) => animation.cancel());
      animationSet.clear();
    };
  }, []);

  const later = useCallback((callback: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      if (alive.current) callback();
    }, ms);
    timers.current.add(timer);
    return timer;
  }, []);
  const track = useCallback((animation: Animation) => {
    animations.current.add(animation);
    if (document.hidden) animation.pause();
    animation.finished.then(
      () => animations.current.delete(animation),
      () => animations.current.delete(animation),
    );
    return animation;
  }, []);
  /** Resolves when the animation ends; resolves false if it was cancelled (for example on unmount). */
  const done = useCallback((animation: Animation) => animation.finished.then(() => alive.current, () => false), []);

  return { later, track, done, hidden, alive };
}
