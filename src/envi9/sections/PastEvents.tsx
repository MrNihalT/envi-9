import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const cardNumber = (index: number) => String(index + 1).padStart(2, "0");
const totalNumber = String(pastEvents.length).padStart(2, "0");
const desktopQuery = "(min-width: 761px) and (min-height: 540px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const clampIndex = (index: number) => Math.max(0, Math.min(pastEvents.length - 1, index));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function ArchiveCardFace({ card, index, onOpen, videoPreview = false }: { card: ArchiveCard; index: number; onOpen: () => void; videoPreview?: boolean }) {
  return <button type="button" className="archive-card" data-suit={index % 4} aria-label={`Open ${card.label.toLowerCase()} ${cardNumber(index)}: ${card.caption}`} onClick={onOpen}
    onPointerEnter={event => {
      if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.currentTarget.querySelector("video")?.play().catch(() => {});
    }}
    onPointerLeave={event => event.currentTarget.querySelector("video")?.pause()}>
    <span className="archive-card-corner" aria-hidden="true"><b>J</b><i>♠</i></span>
    <span className="archive-card-corner archive-card-corner-reverse" aria-hidden="true"><b>J</b><i>♠</i></span>
    <span className="archive-card-media">
      {card.kind === "photo"
        ? <img src={card.src} alt="" width={card.width} height={card.height} loading="lazy" decoding="async"/>
        : videoPreview
          ? <video src={`${card.src}#t=0.25`} poster={card.poster} preload="none" muted playsInline aria-hidden="true" tabIndex={-1}/>
          : <img src={card.poster} alt="" loading="lazy" decoding="async"/>}
      {card.kind === "video" && <span className="archive-play" aria-hidden="true"><Play size={25} fill="currentColor"/></span>}
    </span>
    <span className="archive-card-caption"><small>{cardNumber(index)} / {card.label}</small><strong>{card.caption}</strong></span>
    <span className="archive-card-stamp" aria-hidden="true">ENVI · WILD CARD</span>
  </button>;
}

export function PastEvents() {
  const [staticDeck, setStaticDeck] = useState(() => typeof window === "undefined" || !window.matchMedia(desktopQuery).matches);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia(desktopQuery);
    const update = () => setStaticDeck(!media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return <section id="past-events" className={`past-events ${staticDeck ? "archive-static" : "archive-flourish"}`} aria-labelledby="past-events-title">
    {staticDeck
      ? <SwipeDeck onOpen={setSelectedIndex}/>
      : <FlourishDeck onOpen={setSelectedIndex}/>}
    {selectedIndex !== null && <ArchiveViewer card={pastEvents[selectedIndex]} index={selectedIndex} onClose={() => setSelectedIndex(null)} onMove={direction => setSelectedIndex(value => value === null ? null : (value + direction + pastEvents.length) % pastEvents.length)}/>}
  </section>;
}

function ArchiveHeading() {
  return <div>
    <p className="kicker"><span className="pink-rule"/> THE OLD DECK / ENVI ARCHIVE</p>
    <h2 id="past-events-title">Pick a card.<br/><em>Revisit a moment.</em></h2>
    <p className="archive-intro">Photos and films from previous editions of ENVI. Every card holds a piece of the story.</p>
  </div>;
}

function SwipeDeck({ onOpen }: { onOpen: (index: number) => void }) {
  const reelRef = useRef<HTMLOListElement>(null);
  const pendingIndex = useRef<number | null>(null);
  const settleTimer = useRef<number>();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  // Cards have equal widths and gaps, so the first two give us every snap position.
  const cardStep = (reel: HTMLOListElement) => {
    const [first, second] = reel.children as HTMLCollectionOf<HTMLElement>;
    return second ? second.getBoundingClientRect().left - first.getBoundingClientRect().left : 0;
  };

  const settlePosition = () => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      pendingIndex.current = null;
      const reel = reelRef.current;
      if (!reel) return;
      const step = cardStep(reel);
      if (step > 0) setActiveIndex(clampIndex(Math.round(reel.scrollLeft / step)));
    }, 140);
  };

  const move = (direction: -1 | 1) => {
    const reel = reelRef.current;
    if (!reel) return;
    const step = cardStep(reel);
    if (step <= 0) return;
    const next = clampIndex((pendingIndex.current ?? Math.round(reel.scrollLeft / step)) + direction);
    pendingIndex.current = next;
    reel.scrollTo({
      left: next * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setActiveIndex(next);
    settlePosition();
  };

  return <>
    <div className="wrap archive-heading">
      <ArchiveHeading/>
      <div className="archive-controls" aria-label="Browse archive cards">
        <span className="archive-count" aria-live="polite">{cardNumber(activeIndex)} <span>/ {totalNumber}</span></span>
        <button type="button" aria-label="Previous archive card" onClick={() => move(-1)} disabled={activeIndex === 0}><ArrowLeft aria-hidden="true" size={21}/></button>
        <button type="button" aria-label="Next archive card" onClick={() => move(1)} disabled={activeIndex === pastEvents.length - 1}><ArrowRight aria-hidden="true" size={21}/></button>
      </div>
    </div>
    <ol ref={reelRef} className="archive-deck" aria-label="Past ENVI photos and videos" data-lenis-prevent onScroll={settlePosition} onPointerDown={() => { pendingIndex.current = null; }}>
      {pastEvents.map((card, index) => <li className="archive-card-item" key={card.src}>
        <ArchiveCardFace card={card} index={index} onOpen={() => onOpen(index)}/>
      </li>)}
    </ol>
    <p className="wrap archive-swipe">Swipe the deck <span aria-hidden="true">↔</span> or tap a card to open it.</p>
  </>;
}

function FlourishDeck({ onOpen }: { onOpen: (index: number) => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [{ activeIndex, archivedCount }, setDeckStatus] = useState({ activeIndex: 0, archivedCount: 0 });

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;
    const stage = section.querySelector<HTMLElement>(".archive-stage");
    const progressBar = section.querySelector<HTMLElement>(".archive-stage-progress");
    if (!stage || !progressBar) return;
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".archive-stage-item"), item => ({
      item,
      button: item.querySelector<HTMLButtonElement>(".archive-card"),
      caption: item.querySelector<HTMLElement>(".archive-card-caption"),
      position: -1,
    }));
    cards.forEach(({ button }) => {
      if (!button) return;
      button.tabIndex = -1;
      button.style.pointerEvents = "none";
    });
    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let lastActive = -1;
    let lastArchived = -1;
    // A card takes several scroll steps to cross the stage, overlapping its neighbors.
    const travel = 3.5;
    const scrollSteps = cards.length - 1 + travel;
    const playhead = { progress: 0 };

    const paint = () => {
      const step = playhead.progress * scrollSteps;
      const active = clampIndex(Math.round(step - travel / 2));
      const archived = Math.max(0, Math.floor(step - travel) + 1);

      cards.forEach((card, index) => {
        const t = clamp((step - index) / travel);
        // Cards resting in either pile already have their final transform.
        if (t === card.position) return;
        card.position = t;

        const fromCenter = 2 * t - 1;
        const position = .5 + .5 * Math.sign(fromCenter) * smooth(Math.abs(fromCenter));
        const lift = 1 - smooth(t / .35);
        const land = smooth((t - .65) / .35);
        const stack = lift + land;
        const tilt = land - lift;
        const x = (position - .5) * .76 * width + (index % 5 - 2) * 2 * stack;
        const y = (.5 - position) * .68 * height - .045 * height * Math.sin(2 * Math.PI * position) + (index % 4 - 1.5) * 2 * stack;
        const z = 140 - 260 * stack;
        const turn = 22 * tilt + ((index * 3) % 5 - 2) * stack;
        const scale = 1 - .62 * stack;
        if (card.button) card.button.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${-24 * tilt}deg) rotateY(${32 * tilt}deg) rotateZ(${turn}deg) scale(${scale})`;
        card.item.style.zIndex = String(t === 0 ? cards.length - index : t === 1 ? 100 + index : 1000 - Math.round(Math.abs(t - .5) * 500));
        if (card.caption) card.caption.style.opacity = String(smooth((t - .26) / .11) * smooth((.74 - t) / .11));
      });

      if (active !== lastActive) {
        const previous = cards[lastActive]?.button;
        const next = cards[active].button;
        if (previous) {
          previous.tabIndex = -1;
          previous.style.pointerEvents = "none";
          previous.querySelector("video")?.pause();
        }
        if (next) {
          next.tabIndex = 0;
          next.style.pointerEvents = "auto";
        }
      }
      if (active !== lastActive || archived !== lastArchived) {
        lastActive = active;
        lastArchived = archived;
        setDeckStatus({ activeIndex: active, archivedCount: archived });
      }
      progressBar.style.transform = `scaleX(${playhead.progress})`;
    };

    const animation = gsap.to(playhead, { progress: 1, ease: "none", onUpdate: paint });
    ScrollTrigger.create({
      animation,
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: .35,
      onRefresh: () => {
        width = stage.clientWidth;
        height = stage.clientHeight;
        cards.forEach(card => { card.position = -1; });
        paint();
      },
    });
  }, { scope: sectionRef });

  return <div ref={sectionRef} className="archive-scroll-track">
    <div className="archive-stage">
      <div className="wrap archive-stage-heading"><ArchiveHeading/><p>Scroll to deal · tap to open <span aria-hidden="true">↓</span></p></div>
      <div className="archive-stage-perspective">
        <ol className="archive-stage-cards" aria-label="Past ENVI photos and videos">
          {pastEvents.map((card, index) => <li className="archive-stage-item" key={card.src}><ArchiveCardFace card={card} index={index} onOpen={() => onOpen(index)} videoPreview/></li>)}
        </ol>
      </div>
      <div className="wrap archive-stage-hud" aria-live="off">
        <span>UNSHUFFLED <b>{String(pastEvents.length - archivedCount).padStart(2, "0")}</b></span>
        <span className="archive-stage-counter" aria-live="polite">{cardNumber(activeIndex)} <i>/ {totalNumber}</i></span>
        <span>ARCHIVED <b>{String(archivedCount).padStart(2, "0")}</b></span>
      </div>
      <span className="archive-stage-progress" aria-hidden="true"/>
    </div>
  </div>;
}

function ArchiveViewer({ card, index, onClose, onMove }: { card: ArchiveCard; index: number; onClose: () => void; onMove: (direction: -1 | 1) => void }) {
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    const resumeLenis = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resumeLenis) lenis.stop();
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = oldOverflow;
      if (resumeLenis) lenis.start();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [lenis]);

  return createPortal(<dialog ref={dialogRef} className="archive-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="archive-dialog-panel" data-lenis-prevent>
      <div className="archive-dialog-bar"><span>ENVI ARCHIVE / {cardNumber(index)}</span><button type="button" onClick={onClose} aria-label="Close archive card"><X aria-hidden="true" size={22}/></button></div>
      <div className="archive-dialog-media">
        {card.kind === "photo"
          ? <img key={card.src} src={card.src} alt={card.alt} width={card.width} height={card.height}/>
          : <video key={card.src} src={card.src} controls playsInline preload="metadata" aria-label={card.alt}/>}
      </div>
      <div className="archive-dialog-footer"><div><p>{card.label} from a previous edition</p><h3 id={titleId}>{card.caption}</h3></div>
        <div className="archive-dialog-arrows"><button type="button" onClick={() => onMove(-1)} aria-label="Previous archive card"><ArrowLeft size={20} aria-hidden="true"/></button><button type="button" onClick={() => onMove(1)} aria-label="Next archive card"><ArrowRight size={20} aria-hidden="true"/></button></div>
      </div>
    </div>
  </dialog>, document.body);
}
