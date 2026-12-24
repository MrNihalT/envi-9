import { forwardRef, useEffect, useRef, useState } from "react";
import { Burst } from "./Burst";

const SLOTS = [
  { suit: "♠", corner: "tl", red: false, field: "name", on: "signed", word: "SNAP!" },
  { suit: "♥", corner: "tr", red: true, field: "mobile", on: "sealed", word: "SEALED!" },
  { suit: "♣", corner: "bl", red: false, field: "college", on: "stamped", word: "POW!" },
  { suit: "♦", corner: "br", red: true, field: "throw", on: "ready", word: "READY!" },
] as const;

export type CardState = "idle" | "submitting" | "sealed";

type Props = {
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
 * The calling card: four suit slots, a live ink signature, a wax seal for the mobile number (never the number
 * itself) and a rubber stamp for the college. Every size is relative to the card, so copies scale cleanly.
 */
export const CallingCard = forwardRef<HTMLDivElement, Props>(function CallingCard(
  { name, college, signed, sealed, stamped, ready, state = "idle", onSlot, still = false },
  ref,
) {
  const on = [signed, sealed, stamped, ready];
  const [burst, setBurst] = useState<{ slot: number; id: number } | null>(null);
  const previous = useRef(on);
  const lastCollege = useRef(college.trim());
  if (college.trim()) lastCollege.current = college.trim();
  const signature = name.trim();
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
        style={{ ["--name-len" as string]: Math.max(7, signature.length), ["--college-len" as string]: Math.max(10, stampText.length) }}
      >
        <span className="cc-glow" aria-hidden="true" />
        <span className="cc-band" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <p className="cc-title" aria-hidden={still || undefined}>
          Calling card
        </p>
        <svg className="cc-grin" viewBox="0 0 100 40" aria-hidden="true">
          <path d="M6 8q44 40 88 0q-44 18-88 0z" />
          <path d="M18 15v8M30 19v10M42 21v11M54 21v11M66 20v10M78 16v8" />
        </svg>

        <p className="cc-sign" data-on={signed || undefined}>
          <span className="cc-sign-ink">{signature || <span className="cc-placeholder">Sign here</span>}</span>
          <span className="cc-sign-line" aria-hidden="true" />
        </p>

        <p className="cc-stamp-zone">
          {!stamped && !college.trim() && <span className="cc-placeholder cc-stamp-ghost">College stamp</span>}
          <span className="cc-stamp" data-on={stamped || undefined} aria-hidden={!stamped || undefined}>
            {stampText}
          </span>
        </p>

        <span className="cc-seal-zone">
          <span className="cc-seal-ghost" aria-hidden="true">
            Seal
          </span>
          <span className="cc-seal" data-on={sealed || undefined}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle className="cc-wax" cx="50" cy="50" r="44" />
              <circle className="cc-wax-edge" cx="50" cy="50" r="44" />
              <circle className="cc-wax-ring" cx="50" cy="50" r="31" />
              <path className="cc-wax-pip" d="M50 26l6 9-6 9-6-9z" />
            </svg>
            <b>Sealed</b>
          </span>
        </span>

        {SLOTS.map((slot, i) => {
          const content = (
            <>
              <span className="cc-slot-glyph">{slot.suit}</span>
              {burst?.slot === i && <Burst word={slot.word} tone={i === 1 ? "red" : i === 3 ? "green" : "yellow"} className="cc-burst" />}
            </>
          );
          const common = { className: "cc-slot", "data-corner": slot.corner, "data-red": slot.red || undefined, "data-on": on[i] || undefined };
          return onSlot && !still ? (
            <button
              key={slot.corner}
              type="button"
              {...common}
              onClick={() => onSlot(i)}
              aria-label={i === 3 ? `Review and throw (${ready ? "ready" : "locked"})` : `Edit ${slot.field} (${on[i] ? slot.on : "empty"})`}
            >
              {content}
            </button>
          ) : (
            <span key={slot.corner} {...common} aria-hidden="true">
              {content}
            </span>
          );
        })}
      </div>
    </div>
  );
});
