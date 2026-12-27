import { useId } from "react";

const TAU = Math.PI * 2;
/** A closed curve around the middle of the 100 x 100 seal, from a radius for each angle. */
function ring(radius: (angle: number) => number, points: number) {
  const at = (i: number) => {
    const angle = (i / points) * TAU;
    return `${(50 + Math.cos(angle) * radius(angle)).toFixed(2)} ${(50 + Math.sin(angle) * radius(angle)).toFixed(2)}`;
  };
  return `M${Array.from({ length: points }, (_, i) => at(i)).join("L")}z`;
}

/** Wax poured by hand: a lumpy edge that ran a little further at the lower left. */
const POOL = ring((a) => 45 + Math.sin(a * 3 + 0.6) * 1.5 + Math.sin(a * 5 + 2) * 1.2 + Math.sin(a * 8) * 0.7 + 4.5 * Math.exp(-(((a - 2.25) / 0.24) ** 2)), 96);
/** Three strands woven into a rope: each is the same wave, a third of a turn apart. */
const STRANDS = [0, 1, 2].map((k) => ring((a) => 22.6 + 4.6 * Math.cos(a * 9 + (k * TAU) / 3), 180));

/**
 * The calling card's wax seal: SEALED around the rim, a woven rope, and a stitched grin with diamond eyes in the
 * middle. The die is drawn three times (shadow, light, face) a hair apart, which is what makes it look pressed in.
 */
export function WaxSeal() {
  const id = useId();
  return (
    <svg className="wax" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}wax`} cx="36%" cy="28%" r="80%">
          <stop offset="0" stopColor="#e23a53" />
          <stop offset=".45" stopColor="#b9152f" />
          <stop offset="1" stopColor="#7c0a1f" />
        </radialGradient>
        <path id={`${id}rim`} d="M50 18a32 32 0 1 1-.01 0" />
        <g id={`${id}die`}>
          <circle className="wax-rim" cx="50" cy="50" r="41.4" />
          <text className="wax-solid wax-text">
            <textPath href={`#${id}rim`} textLength="198" lengthAdjust="spacing">
              SEALED ♦ SEALED ♦ SEALED ♦
            </textPath>
          </text>
          {STRANDS.map((d) => (
            <path key={d} className="wax-line" d={d} />
          ))}
          <path className="wax-solid" d="M43.5 40.5l3 4.3-3 4.3-3-4.3zM56.5 40.5l3 4.3-3 4.3-3-4.3z" />
          <path className="wax-solid" d="M36.5 49.5q13.5 9.5 27 0-3.5 13.5-13.5 13.5t-13.5-13.5z" />
        </g>
      </defs>
      <path d={POOL} fill={`url(#${id}wax)`} stroke="#5f0617" strokeWidth="1" />
      <use href={`#${id}die`} className="wax-dark" x="-.7" y="-.8" />
      <use href={`#${id}die`} className="wax-light" x=".7" y=".8" />
      <use href={`#${id}die`} className="wax-mid" />
      <path className="wax-grin" d="M43.5 40.5l3 4.3-3 4.3-3-4.3zM56.5 40.5l3 4.3-3 4.3-3-4.3zM36.5 49.5q13.5 9.5 27 0-3.5 13.5-13.5 13.5t-13.5-13.5z" />
      <path d="M41 56.5v4M46 57.8v4.7M50.5 58v5M55 57.7v4.6M59.5 56.2v3.7" stroke="#e0566a" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M9.5 36Q16 16 35 8.8" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
