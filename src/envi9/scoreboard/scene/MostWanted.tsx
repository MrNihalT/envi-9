import { forwardRef, useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type Ref } from "react";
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
  /** On the title screen the board is a panel of its own rather than a dialog. */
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
      <div className="mw-table" ref={ref}>
        <ol className="mw-cards" data-state={firstLoad ? "loading" : failed ? "failed" : undefined}>
          {PLACES.map((place, i) => {
            const entry = entries?.[i];
            const rank = entry?.rank ?? i + 1;
            const fresh = !!pin?.landed && pin.rank === rank;
            const mine = entry && onOpenCard ? findMyCard(entry, myCards) : null;
            return (
              <li
                key={entry ? `${rank}-${entry.playerName}-${entry.score}` : `empty-${i}`}
                className="mw-card"
                data-place={i + 1}
                data-empty={entry ? undefined : ""}
                data-fresh={fresh || undefined}
                data-mine={mine ? "" : undefined}
                style={{ "--art": `url("${portraits[i]}")` } as CSSProperties}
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
