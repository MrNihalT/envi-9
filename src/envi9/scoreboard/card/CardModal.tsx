import { useEffect, useId, useRef, type MouseEvent, type Ref } from "react";
import { useEscapeToClose } from "../useEscapeToClose";
import { CardActions } from "./CardActions";
import { EnviCard } from "./EnviCard";
import { useCard } from "./useCard";
import "./card-ui.css";

type Props = {
  cardId: string;
  onClose: () => void;
  closeRef?: Ref<HTMLButtonElement>;
};

/**
 * "View / share card" on the game-over screen: the new certificate, loaded from the scoreboard by its ID,
 * with Download PNG, Share and a link to its verify page. Escape and a tap on the backdrop close it.
 * Focus moves to the close button on open; returning it afterwards is the opener's job.
 */
export function CardModal({ cardId, onClose, closeRef }: Props) {
  const titleId = useId();
  const frontRef = useRef<HTMLDivElement>(null);
  const { state, retry } = useCard(cardId);
  useEscapeToClose(onClose);
  const ownClose = useRef<HTMLButtonElement | null>(null);
  const setClose = (element: HTMLButtonElement | null) => {
    ownClose.current = element;
    if (typeof closeRef === "function") closeRef(element);
    else if (closeRef) (closeRef as { current: HTMLButtonElement | null }).current = element;
  };
  useEffect(() => {
    ownClose.current?.focus({ preventScroll: true });
  }, []);
  const onBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div className="cm-modal" onClick={onBackdrop}>
      <div className="cm-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <header className="cm-head">
          <div>
            <p className="cm-kicker" aria-hidden="true">
              ENVI 9 · Certificate
            </p>
            <h2 className="cm-title" id={titleId}>
              Your card
            </h2>
          </div>
          <button ref={setClose} type="button" className="cm-close" onClick={onClose} aria-label="Close card">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="cm-body" aria-busy={state.kind === "loading" || undefined}>
          {state.kind === "ok" ? (
            <EnviCard card={state.card} fit="contain" frontRef={frontRef} />
          ) : state.kind === "loading" ? (
            <div className="cm-wait" role="status">
              <span className="cm-ghost" aria-hidden="true" />
              <p>Dealing your card…</p>
            </div>
          ) : (
            <div className="cm-wait" role="alert">
              <p>
                <b>{state.kind === "notfound" ? "Your card isn't on file yet." : "Your card couldn't be loaded."}</b>{" "}
                {state.kind === "error" ? state.message : "Give it a moment and try again."}
              </p>
              <button type="button" className="ca-btn" onClick={() => void retry()}>
                Retry
              </button>
            </div>
          )}
        </div>

        {state.kind === "ok" && (
          <footer className="cm-foot">
            <p className="cm-hint">
              Tap the card to flip it ·{" "}
              <a href={`/card/${encodeURIComponent(state.card.cardId)}`} target="_blank" rel="noopener">
                Open its verify page
              </a>
            </p>
            <CardActions card={state.card} frontRef={frontRef} />
          </footer>
        )}
      </div>
    </div>
  );
}
