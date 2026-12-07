import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Play, RotateCcw, Spade, X } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";

type ArchiveFilter = "all" | ArchiveCard["kind"];

const filters = [
  { value: "all", label: "All moments" },
  { value: "photo", label: "Photos" },
  { value: "video", label: "Videos" },
] as const;

const archiveEntries = pastEvents.map((card, index) => ({ card, suit: index % 4 }));
const cardTransition = { layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const } };

function dealCards(grid: HTMLUListElement, cards: Element[]) {
  const columns = Number(getComputedStyle(grid).getPropertyValue("--archive-columns"));
  const slots = Array.from(grid.children, (item, index) => ({ item, index })).filter(({ item }) => cards.includes(item));
  const firstRow = Math.floor((slots[0]?.index ?? 0) / columns);

  for (const { item, index } of slots) {
    item.setAttribute("data-dealt", "");
    const card = item.querySelector<HTMLElement>(".archive-card-turn");
    if (!card?.animate || item.querySelector(":focus-visible")) continue;
    card.getAnimations?.().forEach(animation => animation.cancel());

    // Group the sweep by the actual number of columns at this viewport width.
    const column = index % columns;
    const row = Math.floor(index / columns) - firstRow;
    const across = column / (columns - 1) - 0.5;
    const slide = -across * (columns === 2 ? 52 : 94);
    const angle = across * 26;
    card.animate([
      { transform: `perspective(750px) translate3d(${slide}px, 22px, 0) rotateZ(${angle}deg) rotateY(-134deg) scale(.93)`, easing: "cubic-bezier(.22,.7,.24,1)" },
      { transform: `perspective(750px) translate3d(${-slide * 0.09}px, -5px, 12px) rotateZ(${-angle * 0.18}deg) rotateY(6deg) scale(1.012)`, offset: 0.76, easing: "ease-out" },
      { transform: "perspective(750px) translate3d(0, 0, 0) rotateZ(0deg) rotateY(0deg) scale(1)" },
    ], { duration: 540, delay: column * 48 + Math.min(row, 2) * 56, fill: "backwards" });
  }
}

function ArchiveCardButton({ card, suit, onOpen }: { card: ArchiveCard; suit: number; onOpen: (button: HTMLButtonElement) => void }) {
  return (
    <button
      type="button"
      className="archive-card"
      data-suit={suit}
      aria-haspopup="dialog"
      aria-label={`${card.caption}, ${card.label}`}
      onFocus={event => event.currentTarget.querySelector(".archive-card-turn")?.getAnimations?.().forEach(animation => animation.cancel())}
      onClick={event => onOpen(event.currentTarget)}
    >
      <span className="archive-card-turn">
        <span className="archive-card-face">
          <span className="archive-card-corner" aria-hidden="true"><b>J</b><i>♠</i></span>
          <span className="archive-card-corner archive-card-corner-reverse" aria-hidden="true"><b>J</b><i>♠</i></span>
          <span className="archive-card-media">
            {card.kind === "photo" ? (
              <img src={card.src} alt="" width={card.width} height={card.height} loading="lazy" decoding="async" />
            ) : (
              <>
                <img src={card.poster} alt="" loading="lazy" decoding="async" />
                <span className="archive-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
              </>
            )}
          </span>
          <span className="archive-card-caption"><small>{card.label}</small><strong>{card.caption}</strong></span>
          <span className="archive-card-stamp" aria-hidden="true">ENVI · WILD CARD</span>
        </span>
        <span className="archive-card-back" aria-hidden="true"><Spade fill="currentColor" /></span>
      </span>
    </button>
  );
}

export function PastEvents() {
  const reduceMotion = useReducedMotion();
  const gridRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<ArchiveFilter>("all");
  const [selection, setSelection] = useState<{ index: number; opener: HTMLButtonElement } | null>(null);
  const entries = filter === "all" ? archiveEntries : archiveEntries.filter(({ card }) => card.kind === filter);
  const selectedCard = selection && entries[selection.index]?.card;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduceMotion || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(changes => {
      const visible = changes.filter(change => change.isIntersecting).map(change => change.target);
      visible.forEach(card => observer.unobserve(card));
      const undealt = visible.filter(card => !card.hasAttribute("data-dealt"));
      if (undealt.length) dealCards(grid, undealt);
    }, { threshold: 0.25 });

    grid.querySelectorAll(":scope > li:not([data-dealt])").forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [filter, reduceMotion]);

  const replayDeal = () => {
    const grid = gridRef.current;
    if (!grid) return;
    if (grid.getBoundingClientRect().top > window.innerHeight - 64) {
      grid.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    const visible = Array.from(grid.children).filter(item => {
      const { top, bottom } = item.getBoundingClientRect();
      return bottom > 0 && top < window.innerHeight;
    });
    dealCards(grid, visible);
  };

  const move = (direction: -1 | 1) => {
    setSelection(current => current && { ...current, index: (current.index + direction + entries.length) % entries.length });
  };

  return (
    <section id="past-events" className="past-events" aria-labelledby="past-events-title">
      <div className="wrap archive-gallery">
        <div className="archive-heading">
          <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> THE OLD DECK / ENVI ARCHIVE</p>
          <h2 id="past-events-title">Revisit a <em>moment.</em></h2>
          <p className="archive-intro">Photos and films from previous editions of ENVI.</p>
        </div>
        <div className="archive-toolbar">
          <div className="archive-filters" role="group" aria-label="Filter archive moments">
            {filters.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={filter === value} aria-controls="archive-moments" onClick={() => setFilter(value)}>
                {label}
              </button>
            ))}
          </div>
          <div className="archive-toolbar-meta">
            <p className="archive-count" role="status" aria-atomic="true">{entries.length} {filter === "all" ? "moments" : filter === "photo" ? "photos" : "videos"}</p>
            {reduceMotion !== true && <button type="button" className="archive-replay" onClick={replayDeal}><RotateCcw size={15} aria-hidden="true" /> Deal again</button>}
          </div>
        </div>
        <ul ref={gridRef} id="archive-moments" className="archive-grid" role="list" aria-label="Past ENVI moments">
          {entries.map(({ card, suit }, index) => (
            <motion.li
              key={card.src}
              layout={reduceMotion ? false : "position"}
              transition={cardTransition}
            >
              <ArchiveCardButton card={card} suit={suit} onOpen={opener => setSelection({ index, opener })} />
            </motion.li>
          ))}
        </ul>
      </div>
      {selection && selectedCard && (
        <ArchiveViewer
          card={selectedCard}
          position={selection.index + 1}
          total={entries.length}
          opener={selection.opener}
          onClose={() => setSelection(null)}
          onMove={move}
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
            <video key={card.src} src={card.src} poster={card.poster} controls playsInline preload="metadata" aria-label={card.alt} />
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
