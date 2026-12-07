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
const desktopQuery = "(min-width: 761px) and (prefers-reduced-motion: no-preference)";
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

function ArchiveCardFace({ card, index, onOpen }: { card: ArchiveCard; index: number; onOpen: () => void }) {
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
        : <video src={`${card.src}#t=0.25`} preload="metadata" muted playsInline aria-hidden="true" tabIndex={-1}/>}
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
  const [activeIndex, setActiveIndex] = useState(0);

  const move = (direction: -1 | 1) => {
    const reel = reelRef.current;
    if (!reel) return;
    const cards = reel.querySelectorAll<HTMLElement>(".archive-card-item");
    const next = Math.max(0, Math.min(pastEvents.length - 1, activeIndex + direction));
    if (!cards[0] || !cards[next]) return;
    reel.scrollTo({
      left: cards[next].offsetLeft - cards[0].offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setActiveIndex(next);
  };

  const updatePosition = () => {
    const reel = reelRef.current;
    if (!reel) return;
    const cards = reel.querySelectorAll<HTMLElement>(".archive-card-item");
    if (cards.length < 2) return;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (step > 0) setActiveIndex(Math.max(0, Math.min(cards.length - 1, Math.round(reel.scrollLeft / step))));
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
    <ol ref={reelRef} className="archive-deck" aria-label="Past ENVI photos and videos" onScroll={updatePosition}>
      {pastEvents.map((card, index) => <li className="archive-card-item" key={card.src}>
        <ArchiveCardFace card={card} index={index} onOpen={() => onOpen(index)}/>
      </li>)}
    </ol>
    <p className="wrap archive-swipe">Swipe the deck <span aria-hidden="true">↔</span> or tap a card to open it.</p>
  </>;
}

function FlourishDeck({ onOpen }: { onOpen: (index: number) => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [archivedCount, setArchivedCount] = useState(0);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;
    const items = Array.from(section.querySelectorAll<HTMLElement>(".archive-stage-item"));
    const buttons = items.map(item => item.querySelector<HTMLButtonElement>(".archive-card"));
    const captions = items.map(item => item.querySelector<HTMLElement>(".archive-card-caption"));
    let target = 0;
    let current = -1;
    let lastActive = -1;
    let lastArchived = -1;
    const span = 3.5 / (pastEvents.length + 3.5);

    const paint = (progress: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let bestDistance = Infinity;
      let active = 0;
      let archived = 0;
      items.forEach((item, index) => {
        const center = (index + 1.75) / (pastEvents.length + 3.5);
        const raw = .5 + (progress - center) / span;
        const t = clamp(raw);
        if (raw >= 1) archived++;
        if (raw > 0 && raw < 1 && Math.abs(t - .5) < bestDistance) {
          bestDistance = Math.abs(t - .5);
          active = index;
        }
        const u = 2 * t - 1;
        const eased = .5 + .5 * Math.sign(u) * Math.pow(Math.abs(u), 1.7);
        const lift = t <= .35 ? 1 - smooth(t / .35) : 0;
        const land = t >= .65 ? smooth((t - .65) / .35) : 0;
        const x = (eased - .5) * .76 * vw;
        const y = (.5 - eased) * .68 * vh - .045 * vh * Math.sin(2 * Math.PI * t);
        const jitterX = raw <= 0 || raw >= 1 ? ((index * 7) % 7) - 3 : 0;
        const jitterY = raw <= 0 || raw >= 1 ? ((index * 5) % 5) - 2 : 0;
        const angleJitter = raw <= 0 || raw >= 1 ? ((index * 3) % 5) - 2 : 0;
        const scale = 1 - .62 * (lift + land);
        const transform = `translate3d(${(x + jitterX).toFixed(1)}px,${(y + jitterY).toFixed(1)}px,${(140 - 260 * (lift + land)).toFixed(1)}px) rotateX(${(26 * lift - 24 * land).toFixed(1)}deg) rotateY(${(-34 * lift + 34 * land).toFixed(1)}deg) rotateZ(${(-22 * lift + 22 * land + angleJitter).toFixed(1)}deg) skew(${(-16 * lift + 16 * land).toFixed(1)}deg,${(8 * lift - 8 * land).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        const button = buttons[index];
        if (button) button.style.transform = transform;
        item.style.zIndex = raw <= 0 ? String(pastEvents.length - index) : raw >= 1 ? String(100 + index) : String(1000 - Math.round(Math.abs(t - .5) * 500));
        const caption = captions[index];
        if (caption) caption.style.opacity = String(Math.min(clamp((t - .38) / .08), clamp((.62 - t) / .08)));
      });
      if (bestDistance === Infinity) active = progress < .5 ? 0 : pastEvents.length - 1;
      if (active !== lastActive) {
        lastActive = active;
        setActiveIndex(active);
        buttons.forEach((button, index) => { if (button) { button.tabIndex = index === active ? 0 : -1; button.style.pointerEvents = index === active ? "auto" : "none"; } });
      }
      if (archived !== lastArchived) { lastArchived = archived; setArchivedCount(archived); }
      section.style.setProperty("--archive-progress", String(progress));
    };

    const tick = (_time: number, deltaTime: number) => {
      if (Math.abs(target - current) < .0001) return;
      current += (target - current) * (1 - Math.pow(.91, deltaTime / (1000 / 60)));
      if (Math.abs(target - current) < .0001) current = target;
      paint(current);
    };
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: self => { target = self.progress; },
      onRefresh: self => { target = self.progress; if (current < 0) current = target; paint(current); },
    });
    target = trigger.progress;
    current = target;
    paint(current);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); trigger.kill(); };
  }, { scope: sectionRef });

  return <div ref={sectionRef} className="archive-scroll-track">
    <div className="archive-stage">
      <div className="wrap archive-stage-heading"><ArchiveHeading/><p>Scroll to deal · tap to open <span aria-hidden="true">↓</span></p></div>
      <div className="archive-stage-perspective">
        <ol className="archive-stage-cards" aria-label="Past ENVI photos and videos">
          {pastEvents.map((card, index) => <li className="archive-stage-item" key={card.src}><ArchiveCardFace card={card} index={index} onOpen={() => onOpen(index)}/></li>)}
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
