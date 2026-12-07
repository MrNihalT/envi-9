import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Spade, X } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";
import { archiveIndex, useArchiveCarousel } from "./useArchiveCarousel";

const total = pastEvents.length;
const displayNumber = (number: number) => String(number).padStart(2, "0");

function ArchiveCardButton({ card, index, featured, preview, onSelect }: {
  card: ArchiveCard;
  index: number;
  featured: boolean;
  preview: boolean;
  onSelect: (button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      className="archive-card"
      data-suit={index % 4}
      tabIndex={featured ? 0 : -1}
      aria-label={featured ? `Open ${card.caption}, ${card.label}` : `Feature ${card.caption}, ${card.label}`}
      aria-haspopup={featured ? "dialog" : undefined}
      onClick={event => onSelect(event.currentTarget)}
    >
      <span className="archive-card-corner" aria-hidden="true"><b>J</b><i>♠</i></span>
      <span className="archive-card-corner archive-card-corner-reverse" aria-hidden="true"><b>J</b><i>♠</i></span>
      <span className="archive-card-media">
        {card.kind === "photo" ? (
          <img src={card.src} alt="" width={card.width} height={card.height} loading="lazy" decoding="async" draggable={false} />
        ) : (
          <>
            <img src={card.poster} alt="" loading="lazy" decoding="async" draggable={false} />
            {preview && (
              <video
                ref={node => { if (node) { node.muted = true; node.defaultMuted = true; } }}
                src={card.preview} poster={card.poster} muted autoPlay loop playsInline
                aria-hidden="true" tabIndex={-1}
              />
            )}
          </>
        )}
      </span>
      <span className="archive-card-mark" aria-hidden="true">
        {card.kind === "video" ? <><Play size={11} fill="currentColor" /> Film</> : "ENVI · Wild Card"}
      </span>
    </button>
  );
}

export function PastEvents() {
  const reducedMotion = useReducedMotion() === true;
  const { stageRef, activeIndex, moving, dragging, center, step, gestures } = useArchiveCarousel(total, reducedMotion);
  const inView = useInView(stageRef, { amount: .32 });
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [selection, setSelection] = useState<{ index: number; opener: HTMLButtonElement } | null>(null);
  const activeCard = pastEvents[activeIndex];
  const autoplay = !reducedMotion && !paused;
  const preview = autoplay && inView && pageVisible && !moving && !selection;

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!preview || hovered) return;
    const timer = window.setTimeout(() => step(1), activeCard.kind === "video" ? 6500 : 4500);
    return () => window.clearTimeout(timer);
  }, [activeCard, hovered, preview, step]);

  return (
    <section id="past-events" className="past-events" aria-labelledby="past-events-title">
      <div className="wrap archive-heading">
        <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> THE OLD DECK / ENVI ARCHIVE</p>
        <h2 id="past-events-title">Revisit a <em>moment.</em></h2>
      </div>
      <div
        role="group"
        aria-label="Past ENVI moments"
        aria-roledescription="carousel"
        className="archive-carousel"
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
        onFocusCapture={event => { if (event.target.matches(":focus-visible")) setPaused(true); }}
        onKeyDown={event => {
          if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          event.preventDefault();
          if (stageRef.current?.contains(event.target as Node)) stageRef.current.focus({ preventScroll: true });
          setPaused(true);
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <div className="wrap archive-carousel-top">
          <p id="archive-gesture-hint" className="archive-gesture-hint">
            <span className="archive-pointer-hint">Drag or scroll sideways to explore</span>
            <span className="archive-touch-hint">Swipe to explore</span>
          </p>
          {!reducedMotion && (
            <button type="button" className="archive-playback" onClick={() => setPaused(value => !value)} aria-label={paused ? "Start archive autoplay" : "Pause archive autoplay"}>
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              {paused ? "Autoplay" : "Pause"}
            </button>
          )}
        </div>
        <div
          {...gestures}
          ref={stageRef}
          className="archive-wheel"
          data-dragging={dragging}
          tabIndex={-1}
          aria-label="Archive cards"
          aria-describedby="archive-gesture-hint"
          data-lenis-prevent-wheel
          onDragStart={event => event.preventDefault()}
        >
          <ul className="archive-wheel-track" role="list" aria-label="Archive cards">
            {pastEvents.map((card, index) => (
              <li key={card.src} className="archive-wheel-card" data-start={index === 0 ? "" : undefined}>
                <ArchiveCardButton
                  card={card}
                  index={index}
                  featured={activeIndex === index}
                  preview={activeIndex === index && preview}
                  onSelect={opener => {
                    if (activeIndex === index && !moving) setSelection({ index, opener });
                    else center(index);
                  }}
                />
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap archive-console">
          <div className="archive-feature" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
            <p><span>{activeCard.label}</span> <span aria-hidden="true">/</span> {displayNumber(activeIndex + 1)} of {displayNumber(total)}</p>
            <h3>{activeCard.caption}</h3>
          </div>
          <div className="archive-navigation" role="group" aria-label="Browse archive moments">
            <button type="button" aria-label="Previous archive moment" onClick={() => step(-1)}><ArrowLeft size={21} aria-hidden="true" /></button>
            <button type="button" aria-label="Next archive moment" onClick={() => step(1)}><ArrowRight size={21} aria-hidden="true" /></button>
          </div>
          <button type="button" className="archive-open" aria-haspopup="dialog" onClick={event => setSelection({ index: activeIndex, opener: event.currentTarget })}>
            {activeCard.kind === "video" ? "Play full video" : "View photo"} <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      {selection && (
        <ArchiveViewer
          card={pastEvents[selection.index]}
          position={selection.index + 1}
          total={total}
          opener={selection.opener}
          onClose={() => setSelection(null)}
          onMove={direction => setSelection(current => current && { ...current, index: archiveIndex(current.index + direction, total) })}
        />
      )}
    </section>
  );
}


function ArchiveViewer({ card, position, total, opener, onClose, onMove }: {
  card: ArchiveCard;
  position: number;
  total: number;
  opener: HTMLButtonElement;
  onClose: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const oldOverflow = document.body.style.overflow;
    const resumeLenis = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resumeLenis) lenis.stop();
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = oldOverflow;
      if (resumeLenis) lenis.start();
      if (opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [lenis, opener]);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="archive-dialog"
      aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => {
        if (total < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || (event.target as HTMLElement).closest("video")) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          onMove(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="archive-dialog-panel" data-lenis-prevent>
        <div className="archive-dialog-bar">
          <div>
            <p className="archive-dialog-meta">{card.label} <span aria-hidden="true">·</span> {position} of {total}</p>
            <h3 id={titleId}>{card.caption}</h3>
          </div>
          <button type="button" ref={closeRef} onClick={onClose} aria-label="Close archive viewer"><X aria-hidden="true" size={22} /></button>
        </div>
        <div className="archive-dialog-media">
          {card.kind === "photo" ? (
            <img key={card.src} src={card.src} alt={card.alt} width={card.width} height={card.height} />
          ) : (
            <video key={card.src} src={card.src} poster={card.poster} controls muted autoPlay playsInline preload="metadata" aria-label={card.alt} />
          )}
        </div>
        <span className="sr-only" role="status" aria-atomic="true">{card.caption}, {card.label}, {position} of {total}</span>
        {total > 1 && (
          <div className="archive-dialog-arrows" role="group" aria-label="Browse archive moments">
            <button type="button" onClick={() => onMove(-1)}><ArrowLeft size={17} aria-hidden="true" /> Previous</button>
            <button type="button" onClick={() => onMove(1)}>Next <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
