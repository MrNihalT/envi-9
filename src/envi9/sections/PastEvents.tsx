import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Spade, X } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";

type ArchiveFilter = "all" | ArchiveCard["kind"];

const filters = [
  { value: "all", label: "All moments" },
  { value: "photo", label: "Photos" },
  { value: "video", label: "Videos" },
] as const;

const cardTransition = {
  layout: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
  opacity: { duration: 0.24, ease: "easeOut" as const },
};

function ArchiveCardButton({ card, onOpen }: { card: ArchiveCard; onOpen: (button: HTMLButtonElement) => void }) {
  return (
    <button type="button" className="archive-card" data-kind={card.kind} aria-haspopup="dialog" onClick={event => onOpen(event.currentTarget)}>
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
      <span className="archive-card-caption">
        <span>
          <small>{card.label}</small>
          <strong>{card.caption}</strong>
        </span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </span>
    </button>
  );
}

export function PastEvents() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<ArchiveFilter>("all");
  const [selection, setSelection] = useState<{ index: number; opener: HTMLButtonElement } | null>(null);
  const cards = filter === "all" ? pastEvents : pastEvents.filter(card => card.kind === filter);
  const selectedCard = selection && cards[selection.index];

  const move = (direction: -1 | 1) => {
    setSelection(current => current && { ...current, index: (current.index + direction + cards.length) % cards.length });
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
          <p className="archive-count" role="status" aria-atomic="true">{cards.length} {filter === "all" ? "moments" : filter === "photo" ? "photos" : "videos"}</p>
        </div>
        <ul id="archive-moments" className="archive-grid" role="list" aria-label="Past ENVI moments">
          {cards.map((card, index) => (
            <motion.li
              key={card.src}
              layout={reduceMotion ? false : "position"}
              initial={reduceMotion ? false : { opacity: 0.8 }}
              whileInView={reduceMotion ? undefined : { opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={cardTransition}
            >
              <ArchiveCardButton card={card} onOpen={opener => setSelection({ index, opener })} />
            </motion.li>
          ))}
        </ul>
      </div>
      {selection && selectedCard && (
        <ArchiveViewer
          card={selectedCard}
          position={selection.index + 1}
          total={cards.length}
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
