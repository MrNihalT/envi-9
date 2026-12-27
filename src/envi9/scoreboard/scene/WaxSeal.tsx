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

/** How much of the round window each picture fills. The bat and the grin sit in square art, so they step in from the edge. */
const FIT: Record<string, number> = { seal1: 0.92, seal2: 1, seal3: 0.8 };
const WINDOW = 38;

/** The calling card's seal: a picture set in a round window, held by a rim of poured red wax. */
export function WaxSeal({ src }: { src: string }) {
  const id = useId();
  const size = WINDOW * 2 * (FIT[src.slice(src.lastIndexOf("/") + 1, -".webp".length)] ?? 1);
  return (
    <svg className="wax" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}wax`} cx="36%" cy="28%" r="80%">
          <stop offset="0" stopColor="#e23a53" />
          <stop offset=".45" stopColor="#b9152f" />
          <stop offset="1" stopColor="#7c0a1f" />
        </radialGradient>
        <clipPath id={`${id}window`}>
          <circle cx="50" cy="50" r={WINDOW} />
        </clipPath>
      </defs>
      <path d={POOL} fill={`url(#${id}wax)`} stroke="#5f0617" strokeWidth="1" />
      <circle cx="50" cy="50" r={WINDOW} fill="#fff" />
      <g clipPath={`url(#${id}window)`}>
        <image href={src} x={50 - size / 2} y={50 - size / 2} width={size} height={size} />
      </g>
      <circle cx="50.5" cy="50.6" r={WINDOW + 0.6} fill="none" stroke="#ff9aa6" strokeWidth="1.2" />
      <circle cx="50" cy="50" r={WINDOW + 0.2} fill="none" stroke="#5f0617" strokeWidth="1.4" />
      <path d="M9.5 36Q16 16 35 8.8" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
