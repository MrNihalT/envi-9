import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import { SmoothScrollWrapper } from "./envi9/components/SmoothScrollWrapper";
import { JokerIntroLoader } from "./envi9/components/JokerIntroLoader";
import { StoryExperience } from "./envi9/sections/StoryExperience";
import { ScheduleTimeline } from "./envi9/sections/Programme";
import { EventFiles } from "./envi9/sections/FestivalInfo";
import { EstateReturn } from "./envi9/components/EstateReturn";
import { SiteFooter } from "./envi9/sections/SiteFooter";
import { PastEvents } from "./envi9/sections/PastEvents";
import { Coordinators } from "./envi9/sections/Coordinators";
import { Sponsors } from "./envi9/sections/Sponsors";
import { SiteHeader } from "./envi9/components/SiteHeader";
import { CARDS_ENABLED } from "./envi9/scoreboard/features";
import "./envi9/styles/theme.css";
import "./envi9/styles/cinematic.css";
import "./envi9/styles/arkham.css";
import "./envi9/styles/navigation.css";
import "./envi9/styles/past-events.css";
import "./envi9/styles/coordinators.css";
import "./envi9/styles/sponsors.css";
import "./envi9/styles/footer.css";
import "./envi9/styles/estate.css";

// Standalone ARKHAM comic edition. It loads its own fonts and styles only under /comic.
const AsylumComic = lazy(() => import("./envi9/comic/asylum/AsylumComic").then(module => ({ default: module.AsylumComic })));
const isComic = /^\/comic(\/|$)/.test(location.pathname);
// The Mad Shot arcade shooter lives on its own route; its Three.js chunk loads only there.
const MadShotPage = lazy(() => import("./envi9/game/MadShotPage").then(module => ({ default: module.MadShotPage })));
const isMadShot = /^\/mad-shot\/?$/.test(location.pathname);
// Public certificate check (/card/<id>): redraws a Mad Shot score card from the scoreboard. Behind VITE_ENABLE_CARDS.
const CardVerifyPage = lazy(() => import("./envi9/scoreboard/card/CardVerifyPage").then(module => ({ default: module.CardVerifyPage })));
const isCardCheck = CARDS_ENABLED && /^\/card\/[^/]+\/?$/.test(location.pathname);

const EstateBackdrop = lazy(() => import("./envi9/components/EstateBackdrop").then(module => ({ default: module.EstateBackdrop })));

const loadMotionFeatures = () => import("./envi9/motionFeatures").then(module => module.default);

export default function App() {
  return <LazyMotion features={loadMotionFeatures} strict><Route /></LazyMotion>;
}

function Route() {
  if (isMadShot) return <MotionConfig reducedMotion="user">
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#150c22" }} />}><MadShotPage /></Suspense>
  </MotionConfig>;
  if (isCardCheck) return <MotionConfig reducedMotion="user">
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#0c0912" }} />}><CardVerifyPage /></Suspense>
  </MotionConfig>;
  if (isComic) return <MotionConfig reducedMotion="user"><SmoothScrollWrapper>
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#100d13" }} />}><AsylumComic /></Suspense>
  </SmoothScrollWrapper></MotionConfig>;
  return <MotionConfig reducedMotion="user"><FestivalPage/></MotionConfig>;
}

function FestivalPage() {
  const returnPassage = useRef<((arrive: () => void) => Promise<void>) | null>(null);
  const estateDirectory = useRef<HTMLDivElement>(null);
  const [showEstateWorld, setShowEstateWorld] = useState(false);
  useEffect(() => {
    const directory = estateDirectory.current;
    if (!directory || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShowEstateWorld(true);
        observer.disconnect();
      }
    }, { rootMargin: "220% 0px" });
    observer.observe(directory);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    // Old bookmarks open the current programme instead of last year's registration.
    if (/^\/events(\/|$)/.test(location.pathname)) {
      history.replaceState(null, "", "/#hall");
    } else if (location.pathname === "/schedule") {
      history.replaceState(null, "", "/#schedule");
    }
    if (location.hash === "#theme" || location.hash === "#events") history.replaceState(null, "", "/#hall");
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <SmoothScrollWrapper>
        <div className="envi9" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            <StoryExperience />
            <div className="estate-directory" ref={estateDirectory}>
            {showEstateWorld && <Suspense fallback={null}><EstateBackdrop passage={returnPassage} /></Suspense>}
            <EventFiles />
            <div className="schedule-band"><ScheduleTimeline /></div>
            <PastEvents />
            <Coordinators />
            <Sponsors />
            <SiteFooter />
            <EstateReturn passage={returnPassage} />
            </div>
          </main>
        </div>
        <JokerIntroLoader onReveal={() => {}} />
    </SmoothScrollWrapper>
  );
}
