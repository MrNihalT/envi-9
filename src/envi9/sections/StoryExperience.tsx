import { lazy, Suspense, useEffect, useRef, useState } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Volume2, VolumeX } from "lucide-react";
import { useStorySound } from "../components/StorySound";
import { events } from "../data/events";
import { EventQRModal } from "../components/EventQRModal";
import type { Envi9Event } from "../data/types";
import { WINGS, type WingId } from "../scene/wings";
import { createHallRoute, turnHallView, type HallView } from "../scene/hallTour";
import { LOCKDOWN_URL } from "../game/lockdown/entry";

gsap.registerPlugin(ScrollTrigger);
const AsylumScene = lazy(() => import("../components/AsylumScene").then(module => ({ default: module.AsylumScene })));
const galleryEvents = events as Envi9Event[];


export function StoryExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [hallView, setHallView] = useState<HallView>("left");
  const [viewRequest, setViewRequest] = useState(0);
  const [hallPoster, setHallPoster] = useState(1);
  const [hoveredPoster, setHoveredPoster] = useState(-1);
  const [selectedEvent, selectEvent] = useState<Envi9Event | null>(null);
  const [showHallGuide, setShowHallGuide] = useState(true);
  const [wing, setWing] = useState<WingId>("hall");
  const wingInfo = WINGS.find(item => item.id === wing)!;
  const sound = useStorySound();
  const hallRoute = createHallRoute(galleryEvents.length, hallView);
  const currentEvent = galleryEvents[hallPoster];
  const focusedEvent = galleryEvents[hoveredPoster] ?? currentEvent;
  const hallStop = hallRoute.indexOf(hallPoster);

  function turnView(direction: -1 | 1) {
    const nextView = turnHallView(hallView, direction);
    setHallView(nextView);
    setViewRequest(value => value + 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setHallPoster(createHallRoute(galleryEvents.length, nextView)[0] ?? 0);
    setWing("hall");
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
      <div className="asylum-stage"><Suspense fallback={<div className="asylum-world asylum-world-fallback" aria-hidden="true"/>}><AsylumScene viewRequest={viewRequest} hallView={hallView} hallPoster={hallPoster} onViewChange={setHallView} onPosterChange={setHallPoster} onPosterHoverChange={setHoveredPoster} onPosterSelect={selectEvent} onWalk={sound.walk} wing={wing} onWingChange={setWing}/></Suspense></div>
      <div className="asylum-steps">
        <section className="asylum-step asylum-step-arrival" aria-labelledby="arkham-title">
          <div className="wrap asylum-step-frame">
            <div className="arkham-header-spacer" aria-hidden="true"/>
            <div className="asylum-hero-layout"><div className="asylum-step-copy asylum-hero-copy"><h1 id="arkham-title">Enter Arkham.</h1><p className="arkham-hero-lead">A different kind of madness is coming to Devagiri.</p><a className="mobile-event-shortcut" href="#event-files">Explore events <ArrowUpRight size={16} aria-hidden="true"/></a></div></div>
            <div className="arkham-hero-bottom"><span>ENVI NINE / THE GATES ARE OPEN</span><button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={21}/> : <VolumeX size={21}/>}</button></div>
          </div>
        </section>
        <section id="gate" className="asylum-step asylum-step-gate" aria-label="Approach the asylum gates"/>
        <section id="threshold" className="asylum-step asylum-step-threshold" aria-label="Through the doors"/>
        <section id="hall" className="asylum-step asylum-step-hall" data-view={hallView} aria-label="Explore the event wing">
          <div className="wrap hall-gallery-frame">
            <div className="hall-topbar">
              <span>03 / THE EVENT WING</span>
              <p className="hall-touch-hint" hidden={!showHallGuide}>Arrows to turn. Scroll to walk.</p>
              <div className="hall-topbar-actions">
                {wing === "archive" && <a className="hall-game-link" href={LOCKDOWN_URL}><span aria-hidden="true">♠</span> Play Lockdown <ArrowUpRight size={13} aria-hidden="true" /></a>}
                <a className="hall-schedule-link" href="#schedule" aria-label="Schedule" title="Schedule"><CalendarDays aria-hidden="true" size={18}/></a>
                <button type="button" className="sound-toggle hall-sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
              </div>
            </div>
            <div className="hall-poster-fallback"><span>ENVI 9 / EVENT FILE</span><strong>{currentEvent.title}</strong><small>{String(hallStop + 1).padStart(2, "0")} of {galleryEvents.length}</small><button type="button" onClick={() => selectEvent(currentEvent)}>Open event details</button></div>
            {wing === "hall" && <button type="button" className="hall-poster-tap-cue" data-focused={hoveredPoster >= 0} onClick={() => selectEvent(focusedEvent)} aria-label={`Open ${focusedEvent.title} event details`}>
              <span className="hall-poster-tap-icon" aria-hidden="true">↗</span><span className="hall-cue-desktop">Click to view</span><span className="hall-cue-mobile">Tap to view</span>
            </button>}
            <nav className="hall-navigation" aria-label="Event wing navigation">
              <div className="hall-tour-controls">
                <button type="button" className="hall-tour-arrow" onClick={() => turnView(-1)} disabled={hallView === "left" && wing === "hall"} aria-label={hallView === "right" ? "Face front" : "Face left wall"}><ArrowLeft size={23} strokeWidth={2.2}/></button>
                {wing === "hall" ? <button type="button" className="hall-current-event" onClick={() => selectEvent(currentEvent)} aria-label={`View ${currentEvent.title} event details`}>
                  <span className="hall-stop-count">{hallView === "ahead" ? "FRONT" : `${hallView.toUpperCase()} · ${Math.max(0, hallStop) + 1}/${hallRoute.length}`}</span>
                  <strong aria-live="polite">{currentEvent.title}</strong><ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true"/>
                </button> : <button type="button" className="hall-current-event" onClick={() => setWing("hall")}><strong>{wingInfo.label}</strong><span className="hall-room-return">Return to hall</span></button>}
                <button type="button" className="hall-tour-arrow" onClick={() => turnView(1)} disabled={hallView === "right" && wing === "hall"} aria-label={hallView === "left" ? "Face front" : "Face right wall"}><ArrowRight size={23} strokeWidth={2.2}/></button>
              </div>
              <div className="hall-nav-secondary">
                <div className="hall-room-buttons" role="group" aria-label="Choose a room">
                  {WINGS.map(item => <button key={item.id} type="button" aria-pressed={wing === item.id} onClick={() => setWing(item.id)}>{item.id === "hall" ? "Event hall" : item.id === "archive" ? "Archive room" : "Sponsors room"}</button>)}
                </div>
              </div>
            </nav>
          </div>
        </section>
        <div className="hall-exit-walk"><a href="#event-files">Exit to events <ArrowUpRight size={16} aria-hidden="true"/></a></div>
      </div>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => selectEvent(null)}/>

  </div>;
}
