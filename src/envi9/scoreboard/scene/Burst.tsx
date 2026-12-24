import type { CSSProperties } from "react";

const POINTS =
  "50,0 57.3,17.8 71.7,5 70.6,24.2 89.1,18.8 79.7,35.7 98.7,38.9 83,50 98.7,61.1 79.7,64.3 89.1,81.2 70.6,75.8 71.7,95 57.3,82.2 50,100 42.7,82.2 28.3,95 29.4,75.8 10.9,81.2 20.3,64.3 1.3,61.1 17,50 1.3,38.9 20.3,35.7 10.9,18.8 29.4,24.2 28.3,5 42.7,17.8";

/** A printed ink burst with an optional short word. Always decorative: the meaning is announced elsewhere. */
export function Burst({ word, tone = "yellow", className = "", style }: { word?: string; tone?: "yellow" | "red" | "green" | "ink" | "paper"; className?: string; style?: CSSProperties }) {
  return (
    <span className={`go-burst ${className}`} data-tone={tone} style={style} aria-hidden="true">
      <svg viewBox="-4 -4 108 108" preserveAspectRatio="none">
        <polygon className="go-burst-shade" points={POINTS} transform="translate(4 4)" />
        <polygon className="go-burst-fill" points={POINTS} />
      </svg>
      {word && <b>{word}</b>}
    </span>
  );
}
