import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { findMyCard, loadMyCards } from "../card/myCards";
import { CARDS_ENABLED } from "../features";
import { useEscapeToClose } from "../useEscapeToClose";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow-condensed/latin-700.css";
import { useLeaderboard } from "../useLeaderboard";
import { pickMugshots } from "./mugshots";
import "./most-wanted.css";

/** Each place is dealt as a playing card: its rank and suit on a tab, a rogue's portrait, the player's name on a banner. */
const PLACES = [
  { suit: "♥", red: true },
  { suit: "♠", red: false },
  { suit: "♦", red: true },
] as const;
const format = (score: number) => score.toLocaleString("en-IN");
/** Long names and colleges step down a size instead of being cut off. */
const size = (text: string, medium: number, long: number) => (text.length > long ? "long" : text.length > medium ? "medium" : undefined);
/** Where each card sits in the carousel relative to the one in front: -1 left, 0 centre, 1 right (three cards, a loop). */
const offsetOf = (index: number, active: number) => ((index - active + 4) % 3) - 1;
const AUTO_MS = 4200;
const SWIPE_PX = 40;

export type BoardPin = { rank: number | null; landed: boolean };

type BoardProps = {
  refreshKey?: number;
  /** Where the thrown calling card sticks. Rendered hidden until it lands, so the throw can measure it. */
  pin?: BoardPin | null;
  pinRef?: Ref<HTMLSpanElement>;
  pinCard?: ReactNode;
  /** Replaces the subtitle after a throw: the rank reveal. */
  reveal?: string;
  /** What the footer says while nothing else needs saying. */
  hint?: string;
  titleId?: string;
  /** Sits in the header's top-right corner (the modal's close button). */
  action?: ReactNode;
  /** On the title screen the board is a panel of its own rather than a dialog, and deals its cards as a carousel. */
  standalone?: boolean;
  /** Opens a certificate this device issued. Without it (or with cards off) the "Your card" buttons stay hidden. */
  onOpenCard?: (cardId: string, opener: HTMLButtonElement) => void;
};

/**
 * Most Wanted: the public top three. Filled places are face-up cards, empty places stay face down
 * ("Your name here"), and a failed load never blocks submitting. Names and colleges are player input: React text only.
 * The forwarded ref is the card table, which the throw shakes on impact.
 */
export const MostWanted = forwardRef<HTMLDivElement, BoardProps>(function MostWanted(
  {
    refreshKey = 0,
    pin = null,
    pinRef,
    pinCard,
    reveal,
    hint = "Throw your calling card to join the board.",
    titleId,
    action,
    standalone = false,
    onOpenCard,
  },
  ref,
) {
  const ownTitle = useId();
  const headingId = titleId ?? ownTitle;
  const { entries, error, loading, refresh } = useLeaderboard({ refreshKey });
  // Three different rogues, reshuffled every time the board opens; refreshes and the 30 s poll keep the same ones.
  const [portraits] = useState(() => pickMugshots(PLACES.length));
  const firstLoad = loading && !entries;
  const failed = !!error && !entries && !loading;
  const stale = !!error && !!entries;
  const firstEmpty = entries ? entries.length : 0;
  const pinned = (
    <span className="mw-pin" ref={pinRef} data-landed={pin?.landed || undefined} aria-hidden="true">
      {pinCard}
    </span>
  );
  const offBoard = !!pin && (pin.rank === null || pin.rank > 3);
  // Read on every render: tiny, and fresh after a submit on this device.
  const myCards = CARDS_ENABLED && onOpenCard ? loadMyCards() : [];

  // Standing cards need room: the dialog shows a podium when its table is wide and tall enough, rows otherwise.
  // Measured rather than a container query so the title screen's carousel can share the same card styles.
  const carousel = standalone;
  const tableRef = useRef<HTMLDivElement | null>(null);
  const setTable = (element: HTMLDivElement | null) => {
    tableRef.current = element;
    if (typeof ref === "function") ref(element);
    else if (ref) ref.current = element;
  };
  const [podium, setPodium] = useState(false);
  // A short carousel (a landscape phone) floats its arrows over the side cards and stays still.
  const [short, setShort] = useState(false);
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    // Layout size, not getBoundingClientRect: the dialog's entrance scales it.
    const measure = () => {
      if (carousel) setShort(table.clientHeight < 280);
      else setPodium(table.clientWidth >= 540 && table.clientHeight >= 290);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    return () => observer.disconnect();
  }, [carousel]);

  // The carousel: an endless loop of the three places. It advances on its own unless the visitor prefers reduced
  // motion, hovers or focuses it, or takes over with the controls; it never moves while the tab is hidden.
  const [view, setView] = useState({ active: 0, from: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const rotating = carousel && !short && !stopped && !hovered && !focused;
  const go = (step: number, byHand = true) => {
    setView((current) => ({ active: (current.active + step + 3) % 3, from: current.active }));
    if (byHand) setStopped(true);
  };
  const show = (index: number) => {
    setView((current) => (current.active === index ? current : { active: index, from: current.active }));
    setStopped(true);
  };
  useEffect(() => {
    if (!rotating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      if (!document.hidden)
        timer = window.setTimeout(() => setView((current) => ({ active: (current.active + 1) % 3, from: current.active })), AUTO_MS);
    };
    arm();
    document.addEventListener("visibilitychange", arm);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", arm);
    };
  }, [rotating, view.active]);
  const swipe = useRef<{ id: number; x: number } | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    swipe.current = { id: event.pointerId, x: event.clientX };
  };
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? 1 : -1);
  };
  const onCarouselKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  };
  const activeEntry = entries?.[view.active];
  const announcement = activeEntry
    ? `Rank ${activeEntry.rank} of 3: ${activeEntry.playerName}, ${activeEntry.college}, ${format(activeEntry.score)}`
    : `Rank ${view.active + 1} of 3: unclaimed`;

  return (
    <div className="mw" aria-busy={loading || undefined} data-standalone={standalone || undefined}>
      <span className="mw-sky" aria-hidden="true" />
      <header className="mw-head">
        <div className="mw-titles">
          <p className="mw-kicker" aria-hidden="true">
            ENVI 9 · Mad Shot
          </p>
          <h2 className="mw-title" id={headingId}>
            Most wanted
          </h2>
        </div>
        <p className="mw-sub" data-reveal={reveal ? "" : undefined} aria-live="polite">
          {reveal ?? "Top 3 · best score each"}
        </p>
        {action}
      </header>

      {firstLoad && (
        <p className="mw-sr" role="status">
          Loading the leaderboard…
        </p>
      )}
      <div
        className="mw-table"
        ref={setTable}
        data-carousel={carousel || undefined}
        data-short={(carousel && short) || undefined}
        onKeyDown={carousel ? onCarouselKey : undefined}
        onPointerEnter={carousel ? (event) => event.pointerType === "mouse" && setHovered(true) : undefined}
        onPointerLeave={carousel ? () => setHovered(false) : undefined}
        onFocus={carousel ? () => setFocused(true) : undefined}
        onBlur={carousel ? (event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setFocused(false) : undefined}
      >
        <ol
          className="mw-cards"
          data-layout={carousel || podium ? "portrait" : "rows"}
          data-arrange={carousel ? "carousel" : podium ? "podium" : undefined}
          data-state={firstLoad ? "loading" : failed ? "failed" : undefined}
          aria-label="Top 3"
          onPointerDown={carousel ? onPointerDown : undefined}
          onPointerUp={carousel ? onPointerUp : undefined}
          onPointerCancel={carousel ? () => (swipe.current = null) : undefined}
        >
          {PLACES.map((place, i) => {
            const entry = entries?.[i];
            const rank = entry?.rank ?? i + 1;
            const fresh = !!pin?.landed && pin.rank === rank;
            const mine = entry && onOpenCard ? findMyCard(entry, myCards) : null;
            const offset = carousel ? offsetOf(i, view.active) : 0;
            const behind = carousel && offset !== 0;
            // The card that loops from one side to the other fades across instead of sweeping over the front card.
            const wraps = carousel && Math.abs(offset - offsetOf(i, view.from)) === 2;
            return (
              <li
                key={entry ? `${rank}-${entry.playerName}-${entry.score}` : `empty-${i}`}
                className="mw-card"
                data-place={i + 1}
                data-empty={entry ? undefined : ""}
                data-fresh={fresh || undefined}
                data-mine={mine ? "" : undefined}
                style={{ "--art": `url("${portraits[i]}")` } as CSSProperties}
                data-offset={carousel ? offset : undefined}
                data-wrap={wraps || undefined}
                aria-hidden={behind || undefined}
                onClick={behind ? () => show(i) : undefined}
              >
                <span className="mw-art" aria-hidden="true" />
                <span className="mw-index" data-red={place.red || undefined} aria-hidden="true">
                  <b>{rank}</b>
                  <i>{place.suit}</i>
                </span>
                {entry ? (
                  <>
                    <p className="mw-name" data-size={size(entry.playerName, 14, 24)} title={entry.playerName}>
                      <span className="mw-sr">Rank {rank}: </span>
                      <span className="mw-banner">{entry.playerName}</span>
                    </p>
                    <p className="mw-college" data-size={size(entry.college, 36, 70)} title={entry.college}>
                      {entry.college}
                    </p>
                    <p className="mw-score">
                      <small>Bounty</small> <span className="mw-sr">Score </span>
                      <b>{format(entry.score)}</b>
                    </p>
                    {mine && onOpenCard && (
                      <button
                        type="button"
                        className="mw-mine"
                        aria-label="Your card: view or download your certificate"
                        tabIndex={behind ? -1 : undefined}
                        onClick={(event) => onOpenCard(mine, event.currentTarget)}
                      >
                        <span aria-hidden="true">♠</span> Your card
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <p className="mw-name mw-claim">
                      <span className="mw-sr">Rank {rank}: </span>
                      <span className="mw-banner">{firstLoad ? "Dealing…" : i === firstEmpty ? "Your name here" : "Unclaimed"}</span>
                    </p>
                    <p className="mw-score">
                      <small>Bounty</small> <b>???</b>
                    </p>
                  </>
                )}
                {pin && pin.rank === rank && rank <= 3 && pinned}
              </li>
            );
          })}
        </ol>
        {carousel && (
          <div className="mw-nav">
            <button type="button" className="mw-step" onClick={() => go(-1)} aria-label="Previous card">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5 8 12l7 7" />
              </svg>
            </button>
            <div className="mw-dots">
              {PLACES.map((place, i) => (
                <button
                  key={place.suit}
                  type="button"
                  className="mw-dot"
                  data-red={place.red || undefined}
                  aria-label={`Show rank ${i + 1}`}
                  aria-current={view.active === i || undefined}
                  onClick={() => show(i)}
                >
                  <span aria-hidden="true">{place.suit}</span>
                </button>
              ))}
            </div>
            <button type="button" className="mw-step" onClick={() => go(1)} aria-label="Next card">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="mw-step mw-play"
              onClick={() => setStopped((value) => !value)}
              aria-label={stopped ? "Play the carousel" : "Pause the carousel"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {stopped ? <path d="M8 5v14l11-7z" className="mw-fill" /> : <path d="M9 5v14M15 5v14" />}
              </svg>
            </button>
            <p className="mw-sr" aria-live={rotating ? "off" : "polite"}>
              {announcement}
            </p>
          </div>
        )}
      </div>

      <footer className="mw-foot" data-quiet={!pin && !failed && !stale ? "" : undefined}>
        {offBoard ? (
          <>
            {pinned}
            <p>{pin?.landed ? "Filed. Climb into the top 3 next run." : "Incoming…"}</p>
          </>
        ) : failed ? (
          <>
            <p role="alert">
              <b>Board's offline.</b> You can still throw your card.
            </p>
            <button type="button" className="mw-btn" onClick={() => void refresh()}>
              Retry
            </button>
          </>
        ) : stale ? (
          <>
            <p>Showing the last scores loaded.</p>
            <button type="button" className="mw-btn" onClick={() => void refresh()}>
              Refresh
            </button>
          </>
        ) : (
          <p>{pin?.landed ? "Your card is on the board." : entries && entries.length === 0 ? "No scores yet, be the first!" : hint}</p>
        )}
      </footer>
    </div>
  );
});

type ModalProps = BoardProps & {
  onClose: () => void;
  /** While the card is in the air the board can't be closed. */
  closeDisabled?: boolean;
  closeRef?: Ref<HTMLButtonElement>;
  boardRef?: Ref<HTMLDivElement>;
  /** Another dialog (the certificate) is open on top: this one is out of reach until it closes. */
  covered?: boolean;
};

/**
 * The leaderboard as a dialog over the game-over scene. The scene makes everything behind it inert and moves focus
 * to the close button; Escape and a tap on the dimmed backdrop close it. Escape stops here so the game keeps running.
 */
export function LeaderboardModal({ onClose, closeDisabled = false, closeRef, boardRef, covered = false, ...board }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (modalRef.current) modalRef.current.inert = covered;
  }, [covered]);
  // Closing is refused mid-throw (onClose checks), but Escape must still never reach the game.
  useEscapeToClose(onClose);
  const onBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };
  return (
    <div className="mw-modal" ref={modalRef} onClick={onBackdrop}>
      <div className="mw-sheet" role="dialog" aria-modal="true" aria-label="Leaderboard" tabIndex={-1}>
        <MostWanted
          ref={boardRef}
          {...board}
          action={
            <button ref={closeRef} type="button" className="mw-close" onClick={onClose} disabled={closeDisabled} aria-label="Close leaderboard">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          }
        />
      </div>
    </div>
  );
}
