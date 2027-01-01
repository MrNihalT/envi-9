import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { connectScroller } from "../scene/loopDirector";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface SmoothScrollWrapperProps {
  children: ReactNode;
}

/** Mount once around the ENVI 9 page. The loop director, on GSAP's ticker, runs Lenis's only animation loop. */
function LenisTickerBridge({ children, reducedMotion }: SmoothScrollWrapperProps & { reducedMotion: boolean }) {
  // The instance appears after ReactLenis mounts, so subscribe through its context.
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;

    const disconnect = connectScroller(lenis);

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = anchor?.getAttribute("href");
      if (!hash || hash === "#" || anchor?.hasAttribute("download") || lenis.isStopped) return;

      let id: string;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const header = document.querySelector<HTMLElement>(".site-header-inner, .asy-nav");
      const destination = target.parentElement?.classList.contains("pin-spacer") ? target.parentElement : target;
      const directMobileSection = matchMedia("(max-width: 760px)").matches && ["hall", "event-files", "schedule", "location"].includes(id);
      const scrollOffset = id === "hall" ? 0 : -(header?.offsetHeight ?? 0);
      lenis.scrollTo(destination, { immediate: reducedMotion || directMobileSection, offset: scrollOffset });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
      disconnect();
    };
  }, [lenis, reducedMotion]);

  return <>{children}</>;
}

export function SmoothScrollWrapper({ children }: SmoothScrollWrapperProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <ReactLenis
      root
      options={{ autoRaf: false, syncTouch: false, lerp: reducedMotion ? 1 : 0.08, smoothWheel: !reducedMotion }}
    >
      <LenisTickerBridge reducedMotion={reducedMotion}>{children}</LenisTickerBridge>
    </ReactLenis>
  );
}
