import { lazy, Suspense, useCallback, useEffect } from "react";

// The game's 3D signs are painted onto canvases once, so its comic fonts must be ready first (capped at 1.5 s).
const fontsReady = () => Promise.race([
  Promise.all(["48px Bangers", "700 16px 'Comic Neue'", "700 16px 'Space Mono'"].map(font => document.fonts.load(font))).catch(() => undefined),
  new Promise(resolve => setTimeout(resolve, 1500)),
]);
const MadShotGame = lazy(() => import("./MadShotGame").then(async module => { await fontsReady(); return { default: module.MadShotGame }; }));

// The game stylesheet arrives with the game chunk, so the loading card styles itself.
const loadingStyle = { position: "fixed", inset: 0, zIndex: 200, display: "grid", placeItems: "center", background: "#150c22", color: "#1ddd33", font: "italic 800 1.6rem Barlow, sans-serif", letterSpacing: ".04em", textTransform: "uppercase" } as const;

/** "Joker's Last Laugh" on its own page at /mad-shot. Exiting returns to the festival site. */
export function MadShotPage() {
  useEffect(() => {
    const root = document.documentElement;
    const title = document.title;
    document.title = "Mad Shot · ENVI 9";
    root.style.overflow = "hidden";
    // No pull-to-refresh or scroll chaining while aiming.
    root.style.overscrollBehavior = "none";
    return () => { document.title = title; root.style.overflow = ""; root.style.overscrollBehavior = ""; };
  }, []);

  const exit = useCallback(() => {
    // Came from the site: go back to where the visitor was. Opened directly: go to the homepage.
    const fromSite = document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1;
    if (fromSite) history.back(); else location.assign("/");
  }, []);

  return (
    <Suspense fallback={<div className="joker-game-loading" role="status" style={loadingStyle}>Shuffling the deck…</div>}>
      <MadShotGame onExit={exit} />
    </Suspense>
  );
}
