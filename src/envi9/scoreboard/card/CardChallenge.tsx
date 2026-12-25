import { useMemo, useRef, useState, type CSSProperties } from "react";
import { dealRogues } from "../../data/rogueCards";
import type { CardData } from "../types";
import { challengeText, GAME_PATH, gameUrl } from "./links";

const format = (value: number) => value.toLocaleString("en-IN");

/**
 * The open challenge on a certificate page: "Beat 3,550", a fanned hand of rogue cards (a fresh deal on every visit)
 * and a link into Mad Shot. Without a card (a made-up ID) it invites the visitor to earn a real one instead.
 * The player's name is rendered as text, never as HTML.
 */
/** `hand`: the five rogue cards to fan out (the page deals them, so they differ from its fact cards). */
export function CardChallenge({ card, hand: dealt }: { card: CardData | null; hand?: string[] }) {
  const fallback = useMemo(() => dealRogues(5), []);
  const hand = dealt ?? fallback;
  const [note, setNote] = useState("");
  const timer = useRef(0);

  const say = (message: string) => {
    setNote(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(""), 4000);
  };

  async function challenge() {
    if (!card) return;
    const text = challengeText(card.playerName, card.score, card.cardId);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Beat this ENVI 9 score", text });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      say("Challenge copied. Paste it into any chat.");
    } catch {
      say(`Send this link to a friend: ${gameUrl()}`);
    }
  }

  return (
    <section className="cvc" aria-labelledby="cvc-title">
      <div className="cvc-hand" aria-hidden="true">
        {hand.map((src, index) => (
          <img key={src} src={src} alt="" width="150" height="200" loading="lazy" decoding="async" style={{ "--i": index - 2 } as CSSProperties} />
        ))}
      </div>
      <div className="cvc-copy">
        <p className="cvc-kicker">{card ? "Open challenge" : "Want a real card?"}</p>
        <h2 id="cvc-title" className="cvc-title">
          {card ? <>Beat <span className="cvc-score">{format(card.score)}</span></> : "Earn your own"}
        </h2>
        <p className="cvc-text">
          {card ? (
            <><b>{card.playerName}</b> set this score in Mad Shot, the ENVI 9 street shooter. Every saved score gets its own certificate.</>
          ) : (
            "Play Mad Shot, save your score, and ENVI 9 issues a certificate that anyone can check here."
          )}
        </p>
        <div className="cvc-actions">
          <a className="ca-btn cvc-play" data-tone="go" href={GAME_PATH}>
            <span aria-hidden="true">♠</span>
            <span>{card ? "Take the shot" : "Play Mad Shot"}</span>
          </a>
          {card && (
            <button type="button" className="ca-btn" onClick={() => void challenge()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 12h8M14 6l6 6-6 6" />
                <path d="M4 5v14" />
              </svg>
              <span>Challenge a friend</span>
            </button>
          )}
        </div>
        <p className="ca-note cvc-note" role="status">{note}</p>
      </div>
    </section>
  );
}
