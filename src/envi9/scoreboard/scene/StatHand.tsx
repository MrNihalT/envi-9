import { useState } from "react";
import { remarkFor, type StatKey } from "./remarks";

type Stat = { key: StatKey; label: string; value: number; display: string; suit: string; red: boolean };
/** A fanned hand: cards turn up to ±13° and the outer ones sit lower, for any number of cards. */
const fan = (i: number, n: number) => {
  const t = n > 1 ? (i - (n - 1) / 2) / ((n - 1) / 2) : 0;
  return { rot: t * 13, lift: t * t * 9 };
};

/** The run stats dealt as a hand of cards. Each flips (tap, click, Enter or Space) to a jester remark. */
export function StatHand({ stats, onFlip }: { stats: Stat[]; onFlip?: () => void }) {
  const [flipped, setFlipped] = useState<StatKey | null>(null);
  const active = stats.find((stat) => stat.key === flipped);

  return (
    <div className="go-hand-wrap">
      <ol
        className="go-hand"
        aria-label="Run stats. Flip a card for the jester's remark."
        style={{ ["--n" as string]: stats.length, ["--cols" as string]: Math.ceil(stats.length / 2) }}
        data-many={stats.length > 5 || undefined}
      >
        {stats.map((stat, i) => {
          const isFlipped = flipped === stat.key;
          const remark = remarkFor(stat.key, stat.value);
          return (
            <li
              key={stat.key}
              className="go-hand-slot go-anim"
              style={{ ["--i" as string]: i, ["--rot" as string]: `${fan(i, stats.length).rot}deg`, ["--lift" as string]: `${fan(i, stats.length).lift}%` }}
              data-flipped={isFlipped || undefined}
            >
              <button
                type="button"
                className="go-stat"
                style={{
                  ["--chars" as string]: Math.max(3, stat.display.length),
                  // The label's longest word, so a long word ("Headshots") shrinks instead of spilling off the card.
                  ["--lchars" as string]: Math.max(6, ...stat.label.split(" ").map((word) => word.length)),
                }}
                aria-pressed={isFlipped}
                aria-label={`${stat.label}: ${stat.display}. ${isFlipped ? remark : "Flip for the jester's remark."}`}
                onClick={() => {
                  setFlipped(isFlipped ? null : stat.key);
                  onFlip?.();
                }}
              >
                <span className="go-stat-inner">
                  <span className="go-stat-face go-stat-front" data-red={stat.red || undefined}>
                    <span className="go-stat-corner">{stat.suit}</span>
                    <small>{stat.label}</small>
                    <b>{stat.display}</b>
                    <span className="go-stat-corner go-stat-corner-end">{stat.suit}</span>
                  </span>
                  <span className="go-stat-face go-stat-back">
                    <q>{remark}</q>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="go-hand-caption" aria-live="polite">
        {active ? (
          <>
            <b>{active.label}:</b> “{remarkFor(active.key, active.value)}”
          </>
        ) : (
          "Tap a card to hear what the jester thinks."
        )}
      </p>
    </div>
  );
}
