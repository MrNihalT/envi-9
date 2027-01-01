import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { isWalking, onTick, setIntent, startReturn } from "../scene/loopDirector";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** A pause this long ends a gesture, momentum included (ms). */
const REST = 180;
/** A new gesture must cover this many pixels within this many milliseconds to count as meant. */
const PUSH = 160, WINDOW = 700;

/** The far door: a button for everyone, and for a wheel or trackpad a second, deliberate push at the bottom of the page. */
export function EstateReturn() {
  const lenis = useLenis();
  const reducedMotion = usePrefersReducedMotion();
  const button = useRef<HTMLButtonElement>(null);

  function jump() {
    history.replaceState(history.state, "", location.pathname + location.search);
    document.getElementById("main")?.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }

  useEffect(() => {
    if (reducedMotion) return;
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let lastWheel = -Infinity, arrived = Infinity, began = 0, pushed = 0, armed = false;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      const now = performance.now(), rested = now - lastWheel >= REST;
      lastWheel = now;
      if (event.deltaY < 0 || isWalking() || lenis?.isStopped || now - arrived < REST || document.querySelector('[aria-modal="true"], dialog[open]')) {
        armed = false; pushed = 0;
        return;
      }
      if (rested) { armed = true; began = now; pushed = 0; }
      if (armed && now - began > WINDOW) { armed = false; pushed = 0; }
      if (!armed) return;
      pushed += event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1);
      setIntent(pushed / PUSH);
      if (pushed >= PUSH) { armed = false; pushed = 0; button.current?.click(); }
    };
    const stop = onTick("state", () => {
      if (!atBottom()) { arrived = Infinity; setIntent(0); return; }
      if (arrived === Infinity) arrived = performance.now();
      // The door falls shut again when the visitor stops pushing.
      if (performance.now() - lastWheel > 250) setIntent(0);
    });
    window.addEventListener("wheel", wheel, { passive: true });
    return () => { window.removeEventListener("wheel", wheel); setIntent(0); stop(); };
  }, [lenis, reducedMotion]);

  return <div className="estate-return"><button ref={button} onClick={() => void startReturn(jump)}>Enter the asylum gate ↗</button></div>;
}
