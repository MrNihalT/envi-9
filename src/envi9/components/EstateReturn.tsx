import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";

export function EstateReturn() {
  const lenis = useLenis();
  const button = useRef<HTMLButtonElement>(null);

  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function returnToGate() {
    if (timer.current !== undefined) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { arrive(); return; }
    button.current?.setAttribute("data-opening", "true");
    timer.current = window.setTimeout(() => {
      arrive();
      button.current?.removeAttribute("data-opening");
      timer.current = undefined;
    }, 320);
  }

  function arrive() {
    const entrance = document.getElementById("main");
    if (!entrance) return;
    history.replaceState(history.state, "", location.pathname + location.search);
    entrance.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }

  useEffect(() => {
    const atGate = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const canReturn = () => atGate() && !matchMedia("(prefers-reduced-motion: reduce)").matches
      && !document.querySelector('[aria-modal="true"], dialog[open]') && !lenis?.isStopped;
    let touchStart: number | null = null;
    let lastReturn = -Infinity;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.deltaY <= 0) return;
      if (performance.now() - lastReturn < 450) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (canReturn()) {
        lastReturn = performance.now();
        event.stopImmediatePropagation();
        event.preventDefault();
        button.current?.click();
      }
    };
    const start = (event: TouchEvent) => {
      touchStart = canReturn() && event.touches.length === 1 ? event.touches[0].clientY : null;
    };
    const end = (event: TouchEvent) => {
      if (touchStart !== null && touchStart - event.changedTouches[0].clientY > 40 && canReturn()) button.current?.click();
      touchStart = null;
    };
    window.addEventListener("wheel", wheel, { passive: false, capture: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end);
    return () => {
      window.removeEventListener("wheel", wheel, true);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [lenis]);

  return <div className="estate-return"><button ref={button} onClick={returnToGate}><span className="return-door" aria-hidden="true"><i/><i/></span><span>Enter the asylum gate ↗</span></button></div>;
}
