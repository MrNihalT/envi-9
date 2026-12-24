import { useEffect, useRef, useState, type RefObject } from "react";
import type { CardData } from "../types";
import { downloadCardPng } from "./downloadCard";
import { cardVerifyUrl, shareText } from "./links";

type Props = {
  card: CardData;
  /** The card's front face; needed for Download PNG. */
  frontRef?: RefObject<HTMLDivElement | null>;
  className?: string;
};

/**
 * Download PNG and Share. Share uses the Web Share API with the WhatsApp-ready text and verify link; without it the
 * link is copied, and if even that is blocked the link is shown to copy by hand.
 */
export function CardActions({ card, frontRef, className = "" }: Props) {
  const [note, setNote] = useState("");
  const [manualLink, setManualLink] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  const url = cardVerifyUrl(card.cardId);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = (message: string) => {
    setNote(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(""), 4000);
  };

  async function download() {
    const front = frontRef?.current;
    if (!front || busy) return;
    setBusy(true);
    try {
      await downloadCardPng(front, card);
      say("Card image saved.");
    } catch {
      say("The image couldn't be made on this browser. Take a screenshot instead.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = shareText(card.score, card.cardId);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "ENVI 9 certificate", text });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say("Link copied. Paste it anywhere to share.");
    } catch {
      setManualLink(true);
      say("Copy the link below to share it.");
    }
  }

  return (
    <div className={`ca ${className}`}>
      <div className="ca-row">
        {frontRef && (
          <button type="button" className="ca-btn" onClick={() => void download()} disabled={busy}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            <span>{busy ? "Saving…" : "Download PNG"}</span>
          </button>
        )}
        <button type="button" className="ca-btn" data-tone="go" onClick={() => void share()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 12h8M14 6l6 6-6 6" />
            <path d="M4 5v14" />
          </svg>
          <span>Share</span>
        </button>
      </div>
      {manualLink && (
        <input className="ca-link" readOnly value={url} aria-label="Verify link" onFocus={(event) => event.currentTarget.select()} />
      )}
      <p className="ca-note" role="status">
        {note}
      </p>
    </div>
  );
}
