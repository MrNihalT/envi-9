export type Mood = "idle" | "look-l" | "look-r" | "look-d" | "shy" | "wince" | "grin" | "laugh";

const LOOK: Partial<Record<Mood, [number, number]>> = { "look-l": [-1.4, 1.2], "look-r": [1.4, 1.2], "look-d": [0, 1.6] };

/**
 * An original jester playing card that peeks over a panel edge and reacts to the form. Inline SVG, decorative
 * (aria-hidden): every state it shows is also stated in text.
 */
export function Jester({ mood }: { mood: Mood }) {
  const [lx, ly] = LOOK[mood] ?? [0, 0];
  return (
    <span className="go-jester" data-mood={mood} aria-hidden="true">
      <svg viewBox="0 0 64 64" style={{ ["--lx" as string]: `${lx}px`, ["--ly" as string]: `${ly}px` }}>
        {/* The card it hides behind: cut straight at the bottom, so it looks tucked behind the panel edge. */}
        <rect className="jz-card" x="9" y="19" width="46" height="60" rx="5" />
        <path className="jz-pip" d="M15 24l2.2 3-2.2 3-2.2-3z" />
        <path className="jz-pip" d="M49 24l2.2 3-2.2 3-2.2-3z" />
        <g className="jz-body">
          <path className="jz-hat-a" d="M20 31 6.5 11.5 27 24z" />
          <path className="jz-hat-b" d="M24.5 25 32 3.5 39.5 25z" />
          <path className="jz-hat-a" d="M37 24 57.5 11.5 44 31z" />
          <path className="jz-band" d="M19 30.5q13-8 26 0l-1.5 3.5q-11.5-6-23 0z" />
          <circle className="jz-bell" cx="6.5" cy="11" r="3.2" />
          <circle className="jz-bell" cx="32" cy="4" r="3.2" />
          <circle className="jz-bell" cx="57.5" cy="11" r="3.2" />
          <ellipse className="jz-face" cx="32" cy="41.5" rx="12.5" ry="11.5" />
          <path className="jz-cheek" d="M23 44.5l1.6 2.2-1.6 2.2-1.6-2.2z" />
          <path className="jz-cheek" d="M41 44.5l1.6 2.2-1.6 2.2-1.6-2.2z" />
          <g className="jz-eyes">
            <ellipse className="jz-white" cx="27.2" cy="38.6" rx="3.1" ry="3.6" />
            <ellipse className="jz-white" cx="36.8" cy="38.6" rx="3.1" ry="3.6" />
            <g className="jz-pupils">
              <circle cx="27.2" cy="38.8" r="1.6" />
              <circle cx="36.8" cy="38.8" r="1.6" />
            </g>
          </g>
          <g className="jz-squint">
            <path d="M24.4 37.2l3.6 1.6-3.6 1.6" />
            <path d="M39.6 37.2l-3.6 1.6 3.6 1.6" />
          </g>
          <path className="jz-smile" d="M25.5 46.2q6.5 5.4 13 0" />
          <path className="jz-grin" d="M23.6 45.2q8.4 9.6 16.8 0q-8.4 3.4-16.8 0z" />
          <g className="jz-laugh">
            <path d="M24 45q8 11 16 0z" />
            <path className="jz-tongue" d="M28.6 49.6q3.4-2.4 6.8 0q-3.4 2.4-6.8 0z" />
          </g>
          <path className="jz-wobble" d="M25.5 48l2.2-1.6 2.2 1.6 2.1-1.6 2.2 1.6 2.1-1.6 2.2 1.6" />
        </g>
        <g className="jz-hands">
          <circle cx="26.6" cy="74" r="4.8" />
          <circle cx="37.4" cy="74" r="4.8" />
        </g>
      </svg>
    </span>
  );
}
