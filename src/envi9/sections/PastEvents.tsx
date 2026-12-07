import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";

const cardNumber = (index: number) => String(index + 1).padStart(2, "0");

export function PastEvents() {
  const reelRef = useRef<HTMLOListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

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

  return <section id="past-events" className="past-events" aria-labelledby="past-events-title">
    <div className="wrap archive-heading">
      <div>
        <p className="kicker"><span className="pink-rule"/> THE OLD DECK / ENVI ARCHIVE</p>
        <h2 id="past-events-title">Pick a card.<br/><em>Revisit a moment.</em></h2>
        <p className="archive-intro">Photos and films from previous editions of ENVI. Every card holds a piece of the story.</p>
      </div>
      <div className="archive-controls" aria-label="Browse archive cards">
        <span className="archive-count" aria-live="polite">{cardNumber(activeIndex)} <span>/ {cardNumber(pastEvents.length)}</span></span>
        <button type="button" aria-label="Previous archive card" onClick={() => move(-1)} disabled={activeIndex === 0}><ArrowLeft aria-hidden="true" size={21}/></button>
        <button type="button" aria-label="Next archive card" onClick={() => move(1)} disabled={activeIndex === pastEvents.length - 1}><ArrowRight aria-hidden="true" size={21}/></button>
      </div>
    </div>
    <ol ref={reelRef} className="archive-deck" aria-label="Past ENVI photos and videos" onScroll={updatePosition}>
      {pastEvents.map((card, index) => <li className="archive-card-item" key={card.src}>
        <button type="button" className="archive-card" data-suit={index % 4} aria-label={`Open ${card.label.toLowerCase()} ${cardNumber(index)}: ${card.caption}`} onClick={() => setSelectedIndex(index)}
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
        </button>
      </li>)}
    </ol>
    <p className="wrap archive-swipe">Swipe the deck <span aria-hidden="true">↔</span> or tap a card to open it.</p>
    {selectedIndex !== null && <ArchiveViewer card={pastEvents[selectedIndex]} index={selectedIndex} onClose={() => setSelectedIndex(null)} onMove={direction => setSelectedIndex(value => value === null ? null : (value + direction + pastEvents.length) % pastEvents.length)}/>}
  </section>;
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
