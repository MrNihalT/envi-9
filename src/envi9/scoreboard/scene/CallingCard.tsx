import { forwardRef, useEffect, useRef, useState } from "react";
import { Burst } from "./Burst";
import { portraitFocus } from "./mugshots";
import { WaxSeal } from "./WaxSeal";

const SLOTS = [
  { suit: "♠", pip: "M12 1.5C15 6 21.5 9.4 21.5 14.6a4.8 4.8 0 0 1-8.2 3.4c.2 2 .9 3.4 2.2 4.5h-7c1.3-1.1 2-2.5 2.2-4.5a4.8 4.8 0 0 1-8.2-3.4C2.5 9.4 9 6 12 1.5z", red: false, field: "name", on: "signed", word: "SNAP!" },
  { suit: "♥", pip: "M12 22C8.5 17 2 13.3 2 8.2A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.2C22 13.3 15.5 17 12 22z", red: true, field: "PIN", on: "sealed", word: "SEALED!" },
  { suit: "♣", pip: "M12 1.8a4.8 4.8 0 0 1 3.9 7.6 4.9 4.9 0 1 1-2.7 8.3c.2 2.1.9 3.6 2.3 4.8h-7c1.4-1.2 2.1-2.7 2.3-4.8a4.9 4.9 0 1 1-2.7-8.3A4.8 4.8 0 0 1 12 1.8z", red: false, field: "college", on: "stamped", word: "POW!" },
  { suit: "♦", pip: "M12 1.5 20.5 12 12 22.5 3.5 12z", red: true, field: "throw", on: "ready", word: "READY!" },
] as const;

export type CardState = "idle" | "submitting" | "sealed";

/** The torn top edge of the signature slip, in a 100 x 54 box. The same tear every time. */
const TEAR = Array.from({ length: 41 }, (_, i) => {
  const y = 3.2 + Math.sin(i * 0.55) * 1.1 + Math.sin(i * 2.3) * 0.7 + (((i * 37) % 11) / 11 - 0.5) * 1.3;
  return `${(i * 2.5).toFixed(1)} ${y.toFixed(2)}`;
}).join("L");

type Props = {
  /** The rogue on the card: a path from MUGSHOTS. */
  art: string;
  /** The picture in the wax seal: a path from SEALS. */
  seal: string;
  name: string;
  college: string;
  signed: boolean;
  sealed: boolean;
  stamped: boolean;
  ready: boolean;
  state?: CardState;
  /** Makes the suit slots buttons that jump back to a step. */
  onSlot?: (index: number) => void;
  /** A static copy (the flying card and the pinned card): no bursts, no buttons. */
  still?: boolean;
};

/**
 * The calling card: a rogue's portrait over a torn slip with a live ink signature and the college stamp, a wax seal
 * for the secret PIN (never the PIN itself) across the tear, and four suits down the side that fill in as the card is
 * completed. Every size is relative to the card, so copies scale cleanly.
 */
export const CallingCard = forwardRef<HTMLDivElement, Props>(function CallingCard(
  { art, seal, name, college, signed, sealed, stamped, ready, state = "idle", onSlot, still = false },
  ref,
) {
  const on = [signed, sealed, stamped, ready];
  const [burst, setBurst] = useState<{ slot: number; id: number } | null>(null);
  const previous = useRef(on);
  const lastCollege = useRef(college.trim());
  if (college.trim()) lastCollege.current = college.trim();
  const signature = name.trim();
  const focus = portraitFocus(art);
  const stampText = college.trim() || lastCollege.current;

  const key = on.join();
  useEffect(() => {
    if (still) return;
    const before = previous.current;
    const now = key.split(",").map((value) => value === "true");
    previous.current = now;
    const landed = now.findIndex((value, i) => value && !before[i]);
    if (landed < 0) return;
    const id = Date.now();
    setBurst({ slot: landed, id });
    const timer = window.setTimeout(() => setBurst((current) => (current?.id === id ? null : current)), 760);
    return () => window.clearTimeout(timer);
  }, [key, still]);

  return (
    <div className="cc-motion" ref={ref}>
      <div
        className="cc"
        data-state={state}
        data-ready={ready || undefined}
        style={{ ["--name-len" as string]: Math.max(8, signature.length), ["--college-len" as string]: Math.max(10, stampText.length) }}
      >
        <span className="cc-paper" aria-hidden="true">
          <img
            className="cc-art"
            src={art}
            alt=""
            draggable={false}
            onError={(event) => (event.currentTarget.hidden = true)}
            style={{ objectPosition: `${focus.x}% ${focus.y}%`, transformOrigin: `${focus.x}% ${focus.y}%`, scale: String(focus.zoom) }}
          />
          <svg className="cc-slip" viewBox="0 0 100 54" preserveAspectRatio="none">
            <path className="cc-slip-shade" d={`M${TEAR}V54H0z`} transform="translate(0 -1.6)" />
            <path className="cc-slip-fibre" d={`M${TEAR}V54H0z`} transform="translate(0 -.7)" />
            <path className="cc-slip-paper" d={`M${TEAR}V54H0z`} transform="translate(0 .5)" />
          </svg>
        </span>
        <p className="go-sr" aria-hidden={still || undefined}>
          Calling card
        </p>

        <div className="cc-write">
          <p className="cc-sign" data-on={signed || undefined}>
            <span className="cc-sign-ink">{signature || <span className="cc-placeholder">Sign here</span>}</span>
          </p>
          <p className="cc-stamp-zone">
            {!stamped && !college.trim() && <span className="cc-placeholder">College stamp</span>}
            <span className="cc-stamp" data-on={stamped || undefined} aria-hidden={!stamped || undefined}>
              {stampText}
            </span>
          </p>
        </div>

        <span className="cc-seal-zone">
          {!sealed && (
            <span className="cc-seal-ghost" aria-hidden="true">
              Seal
            </span>
          )}
          <span className="cc-seal" data-on={sealed || undefined} aria-hidden={!sealed || undefined}>
            <WaxSeal src={seal} />
            <span className="go-sr">Sealed</span>
          </span>
        </span>

        <span className="cc-rail">
        {SLOTS.map((slot, i) => {
          const content = (
            <>
              <svg className="cc-slot-glyph" viewBox="0 0 24 24" aria-hidden="true">
                <path d={slot.pip} />
              </svg>
              {burst?.slot === i && <Burst word={slot.word} tone={i === 1 ? "red" : i === 3 ? "green" : "yellow"} className="cc-burst" />}
            </>
          );
          const common = { className: "cc-slot", "data-red": slot.red || undefined, "data-on": on[i] || undefined };
          return onSlot && !still ? (
            <button
              key={slot.suit}
              type="button"
              {...common}
              onClick={() => onSlot(i)}
              aria-label={i === 3 ? `Review and throw (${ready ? "ready" : "locked"})` : `Edit ${slot.field} (${on[i] ? slot.on : "empty"})`}
            >
              {content}
            </button>
          ) : (
            <span key={slot.suit} {...common} aria-hidden="true">
              {content}
            </span>
          );
        })}
        </span>
      </div>
    </div>
  );
});
