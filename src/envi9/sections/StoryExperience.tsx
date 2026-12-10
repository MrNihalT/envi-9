import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, CalendarDays, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import { useStorySound } from "../components/StorySound";
import { events } from "../data/events";
import { EventQRModal } from "../components/EventQRModal";
import type { Envi9Event } from "../data/types";
import { WINGS, type WingId } from "../scene/wings";

gsap.registerPlugin(ScrollTrigger);
const AsylumScene = lazy(() => import("../components/AsylumScene").then(module => ({ default: module.AsylumScene })));
const galleryEvents = events as Envi9Event[];
type HallView = "left" | "ahead" | "right";
const hallViews = [
  { view: "left", label: "Left wall", key: "ArrowLeft" },
  { view: "ahead", label: "Ahead", key: "ArrowUp" },
  { view: "right", label: "Right wall", key: "ArrowRight" },
] as const;

/** Custom sculpted directional pointer arrow for the hall navigation bar. */
function HallDirectionArrow({ direction }: { direction: HallView }) {
  const rotation = direction === "left" ? -90 : direction === "right" ? 90 : 0;
  return (
    <span className="hall-arrow-badge" aria-hidden="true">
      <svg className="hall-arrow-svg" viewBox="0 0 24 24" width="18" height="18" fill="none" style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}>
        <path
          d="M12 3.25 4.85 10.9a.85.85 0 0 0 .62 1.43h3.98l.42 7.35a.85.85 0 0 0 .85.8l1.28-.8 1.28.8a.85.85 0 0 0 .85-.8l.42-7.35h3.98a.85.85 0 0 0 .62-1.43L12 3.25Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export function StoryExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [hallView, setHallView] = useState<HallView>("ahead");
  const [hallPoster, setHallPoster] = useState(1);
  const [selectedEvent, selectEvent] = useState<Envi9Event | null>(null);
  const [showHallGuide, setShowHallGuide] = useState(true);
  const [wing, setWing] = useState<WingId>("hall");
  const wingInfo = WINGS.find(item => item.id === wing)!;
  const sound = useStorySound();
  const firstOnWall = hallView === "left" ? 1 : 2;
  const currentIndex = hallView === "ahead" ? 0 : hallPoster % 2 === firstOnWall % 2 ? hallPoster : firstOnWall;
  const currentEvent = galleryEvents[currentIndex];

  function navigateHall(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const control = hallViews.find(item => item.key === event.key);
    if (!control) return;
    event.preventDefault();
    setHallView(control.view);
    setWing("hall");
    event.currentTarget.querySelector<HTMLButtonElement>(`button[value="${control.view}"]`)?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const hall = root.current?.querySelector<HTMLElement>("#hall");
    if (!hall) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) return;
      observer.disconnect();
      timer = setTimeout(() => setShowHallGuide(false), 3000);
    }, { rootMargin: "0px 0px -35% 0px" });
    observer.observe(hall);
    return () => { observer.disconnect(); if (timer) clearTimeout(timer); };
  }, []);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".asylum-step-copy, .arkham-scroll-reveal").forEach(element => {
        gsap.from(element, { y: 36, opacity: 0, duration: .75, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 82%", once: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  return <div className="arkham-story" ref={root}>
    <div className="asylum-journey">
      <div className="asylum-stage"><Suspense fallback={<div className="asylum-world asylum-world-fallback" aria-hidden="true"/>}><AsylumScene hallView={hallView} hallPoster={currentIndex} onViewChange={setHallView} onPosterChange={setHallPoster} onPosterSelect={selectEvent} onWalk={sound.walk} wing={wing} onWingChange={setWing}/></Suspense></div>
      <div className="asylum-steps">
        <section className="asylum-step asylum-step-arrival" aria-labelledby="arkham-title">
          <div className="wrap asylum-step-frame">
            <div className="arkham-header-spacer" aria-hidden="true"/>
            <div className="asylum-hero-layout"><div className="asylum-step-copy asylum-hero-copy"><h1 id="arkham-title">Enter<br/><em>Arkham.</em></h1><p className="arkham-hero-lead">A different kind of madness is coming to Devagiri.</p><div className="arkham-hero-actions"><a className="arkham-text-link" href="#event-files">All eight events</a></div></div></div>
            <div className="arkham-hero-bottom"><span>ENVI NINE / THE GATES ARE OPEN</span><button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={21}/> : <VolumeX size={21}/>}</button></div>
          </div>
        </section>
        <section id="gate" className="asylum-step asylum-step-gate" aria-label="Approach the asylum gates"/>
        <section id="threshold" className="asylum-step asylum-step-threshold" aria-label="Through the doors"/>
        <section id="hall" className="asylum-step asylum-step-hall" data-view={hallView} aria-label="Explore the event wing">
          <div className="wrap hall-gallery-frame">
            <div className="hall-topbar">
              <span>03 / THE EVENT WING</span>
              <p className="hall-touch-hint" hidden={!showHallGuide}>Swipe to turn. Scroll to walk.</p>
              <div className="hall-topbar-actions">
                <a className="hall-schedule-link" href="#schedule" aria-label="Schedule" title="Schedule"><CalendarDays aria-hidden="true" size={18}/></a>
                <button type="button" className="sound-toggle hall-sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
              </div>
            </div>
            <nav className="hall-navigation" aria-label="Event wing navigation">
              <div className="hall-wing-controls" role="group" aria-label="Walk to a wing of the asylum">
                {WINGS.map(item => (
                  <button type="button" key={item.id} aria-pressed={wing === item.id} onClick={() => setWing(item.id)}>{item.label}</button>
                ))}
              </div>
              {wing !== "hall" ? <p className="hall-wing-caption" aria-live="polite"><strong>{wingInfo.label}</strong><span>{wingInfo.caption}</span></p> : <div className="hall-event-actions">
                <button type="button" className="hall-current-event" onClick={click => {
                  click.currentTarget.focus({ preventScroll: true });
                  selectEvent(currentEvent);
                }} aria-label={`View ${currentEvent.title} event details`}>
                  <strong aria-live="polite">{currentEvent.title}</strong>
                  <span className="hall-event-arrow" aria-hidden="true"><ArrowUpRight size={16} strokeWidth={2.3}/></span>
                </button>
                <a className="hall-directory-link" href="#event-files"><LayoutGrid aria-hidden="true" size={17}/>All events</a>
              </div>}
              <div className="hall-view-controls" role="group" aria-label="Choose a view of the event wing" onKeyDown={navigateHall}>
                {hallViews.map(({ view, label }) => (
                  <button type="button" key={view} value={view} aria-pressed={wing === "hall" && hallView === view} onClick={() => { setHallView(view); setWing("hall"); }}>
                    <HallDirectionArrow direction={view}/><span>{label}</span>
                  </button>
                ))}
              </div>
            </nav>
          </div>
        </section>
      </div>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => selectEvent(null)}/>

  </div>;
}
