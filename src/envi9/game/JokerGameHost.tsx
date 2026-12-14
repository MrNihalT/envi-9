import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { GAME_OPEN_FLAG, OPEN_GAME_EVENT } from "./signal";

// The stealth game, art, styles and fonts arrive only after the secret card is activated.
// Cached comic lettering needs the display fonts before its first paint (capped at 1.5 s).
const fontsReady = () => Promise.race([
  Promise.all(["48px Bangers", "700 16px 'Comic Neue'"].map(font => document.fonts.load(font))).catch(() => undefined),
  new Promise(resolve => setTimeout(resolve, 1500)),
]);
const JokerGame = lazy(() => import("./JokerGame").then(async module => { await fontsReady(); return { default: module.JokerGame }; }));

// The game stylesheet arrives with the game chunk, so the loading card styles itself.
const loadingStyle = { position: "fixed", inset: 0, zIndex: 200, display: "grid", placeItems: "center", background: "#150c22", color: "#1ddd33", font: "italic 800 1.6rem Barlow, sans-serif", letterSpacing: ".04em", textTransform: "uppercase" } as const;

class GameBoundary extends Component<{ children: ReactNode; onExit(): void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div style={loadingStyle} role="dialog" aria-modal="true" aria-label="Game unavailable"><div style={{ padding: 24, textAlign: "center" }}><p>The secret issue couldn't load.</p><button type="button" autoFocus onClick={this.props.onExit}>Return to the archive</button></div></div>;
  }
}

/**
 * Listens for the hidden card and mounts "Joker's Last Laugh" over the page. While it is open the page
 * cannot scroll, the asylum scene stops rendering, and the browser Back button closes the game.
 */
export function JokerGameHost() {
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const openRef = useRef(false);
  const saved = useRef({ scroll: 0, focus: null as HTMLElement | null, pushed: false });

  const close = useCallback(() => {
    if (!openRef.current) return;
    openRef.current = false;
    const popEntry = saved.current.pushed && history.state?.envi9Game;
    saved.current.pushed = false;
    setOpen(false);
    if (popEntry) history.back();
  }, []);

  useEffect(() => {
    const onOpen = () => {
      if (openRef.current) return;
      openRef.current = true;
      saved.current = { scroll: scrollY, focus: document.activeElement as HTMLElement | null, pushed: true };
      history.pushState({ ...(history.state ?? {}), envi9Game: true }, "");
      setOpen(true);
    };
    const onPop = () => {
      if (!openRef.current) return;
      openRef.current = false;
      saved.current.pushed = false;
      setOpen(false);
    };
    window.addEventListener(OPEN_GAME_EVENT, onOpen);
    window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener(OPEN_GAME_EVENT, onOpen); window.removeEventListener("popstate", onPop); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const { scroll, focus } = saved.current;
    root.dataset[GAME_OPEN_FLAG] = "open";
    // The page behind the game leaves the tab order and the accessibility tree.
    const page = document.querySelector<HTMLElement>(".envi9");
    page?.setAttribute("inert", "");
    lenis?.stop();
    const overflow = root.style.overflow, overscroll = root.style.overscrollBehavior;
    root.style.overflow = "hidden";
    // No pull-to-refresh or scroll chaining while aiming.
    root.style.overscrollBehavior = "none";
    return () => {
      delete root.dataset[GAME_OPEN_FLAG];
      page?.removeAttribute("inert");
      root.style.overflow = overflow;
      root.style.overscrollBehavior = overscroll;
      lenis?.start();
      // Return to exactly where the visitor found the card.
      if (lenis) lenis.scrollTo(scroll, { immediate: true, force: true }); else scrollTo(0, scroll);
      focus?.focus?.({ preventScroll: true });
    };
  }, [open, lenis]);

  if (!open) return null;
  return createPortal(
    <GameBoundary onExit={close}>
      <Suspense fallback={<div className="joker-game-loading" style={loadingStyle}><div><p role="status">Opening the secret issue…</p><button type="button" onClick={close}>Return to the archive</button></div></div>}>
        <JokerGame onExit={close} />
      </Suspense>
    </GameBoundary>,
    document.body,
  );
}
