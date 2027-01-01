import { useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { useLenis } from "lenis/react";

export function EstateReturn({ passage }: { passage: MutableRefObject<((arrive: () => void) => Promise<void>) | null> }) {
  const lenis = useLenis();
  const button = useRef<HTMLButtonElement>(null);

  const crossing = useRef(false);
  async function returnToGate() {
    if (crossing.current) return;
    if (!passage.current || matchMedia("(prefers-reduced-motion: reduce)").matches) { arrive(); return; }
    crossing.current = true;
    try { await passage.current(arrive); }
    finally { crossing.current = false; }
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
    let lastReturn = -Infinity;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.deltaY <= 0) return;
      if (crossing.current || performance.now() - lastReturn < 450) {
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
    window.addEventListener("wheel", wheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener("wheel", wheel, true);
    };
  }, [lenis]);

  return <div className="estate-return"><button ref={button} onClick={returnToGate}>Enter the asylum gate ↗</button></div>;
}
