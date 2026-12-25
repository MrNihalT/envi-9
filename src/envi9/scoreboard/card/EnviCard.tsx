import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import type { CardData } from "../types";
import { style as cardStyle, shortCode, type Ring } from "./cardStyle";
import { cardDisplayUrl, cardQr, qrPath } from "./links";
import "./envi-card.css";

export const CARD_LOGO = "/images/brand/brandLogo.webp";
export const CARD_WORDMARK = "/images/brand/brandName.webp";
const CARD_W = 390;
const CARD_H = 546;
/** The reference fits about one line of name and two of college; longer ones step down a size to stay on the card. */
const nameSize = (text: string) => (text.length > 26 ? "long" : text.length > 18 ? "medium" : undefined);
const collegeSize = (text: string) => (text.length > 90 ? "long" : text.length > 44 ? "medium" : undefined);
const FONT_HREF = "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Space+Grotesk:wght@400;500;700&display=swap";

/** Cinzel and Space Grotesk come from Google Fonts, as in the reference; the card falls back to serif / system-ui. */
export function ensureCardFonts() {
  if (typeof document === "undefined" || document.querySelector("link[data-envi-card-fonts]")) return;
  const preconnect = document.createElement("link");
  preconnect.rel = "preconnect";
  preconnect.href = "https://fonts.gstatic.com";
  preconnect.crossOrigin = "anonymous";
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = FONT_HREF;
  sheet.dataset.enviCardFonts = "";
  document.head.append(preconnect, sheet);
}

/** Scales the 390 × 546 card down to its box (never up), keeping the poker ratio. */
function useFitScale(fit: "width" | "contain") {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const width = box.clientWidth;
      const height = fit === "contain" ? box.clientHeight : Infinity;
      const next = Math.min(1, width / CARD_W, height / CARD_H);
      setScale(next > 0 ? Math.round(next * 1000) / 1000 : 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [fit]);
  return { boxRef, scale };
}

function RingLayers({ list, size, viewBox, origin, opacity }: { list: Ring[]; size: [number, number]; viewBox: string; origin: string; opacity: number }) {
  return (
    <>
      {list.map((ring, i) => (
        <div
          key={i}
          className="ec-ring"
          style={{ transformOrigin: origin, animationDuration: `${ring.duration.toFixed(1)}s`, animationDelay: `${ring.delay.toFixed(1)}s` }}
        >
          <svg width={size[0]} height={size[1]} viewBox={viewBox} aria-hidden="true">
            {ring.paths.map((d, j) => (
              <path key={j} d={d} fill="none" stroke={ring.color} strokeWidth={ring.strokeWidth} opacity={opacity} />
            ))}
          </svg>
        </div>
      ))}
    </>
  );
}

function Corner({ suit, color, className }: { suit: string; color: string; className: string }) {
  return (
    <div className={`ec-corner ${className}`} style={{ color }}>
      {["J", "O", "K", "E", "R"].map((letter) => (
        <span key={letter}>{letter}</span>
      ))}
      <span className="ec-suit">{suit}</span>
    </div>
  );
}

type Props = {
  card: CardData;
  /** "width": scale to the box's width (pages). "contain": fit the box both ways (dialogs). */
  fit?: "width" | "contain";
  /** The front face, for the PNG export. */
  frontRef?: Ref<HTMLDivElement>;
};

/**
 * The ENVI 9 Joker certificate card, drawn from the card record and its seed. Click, Enter or Space flips it.
 * Names and colleges are React text: never inserted as markup. The phone number is never part of a card.
 */
export function EnviCard({ card, fit = "width", frontRef }: Props) {
  const [flipped, setFlipped] = useState(false);
  const summaryId = useId();
  const { boxRef, scale } = useFitScale(fit);
  const look = useMemo(() => cardStyle(String(card.styleSeed || card.cardId)), [card.styleSeed, card.cardId]);
  const qr = useMemo(() => {
    const matrix = cardQr(card.cardId);
    return { size: matrix.size, d: qrPath(matrix) };
  }, [card.cardId]);
  const code = shortCode(card.cardId);
  const score = Number(card.score).toLocaleString("en-IN");
  const rank = card.issuedRank;

  useEffect(ensureCardFonts, []);

  return (
    <div className="ec-box" ref={boxRef} data-fit={fit}>
      <p className="ec-sr" id={summaryId}>
        ENVI 9 certificate {code} for {card.playerName}, {card.college}: {score} points
        {rank ? `, rank ${rank} when issued` : ""}. Issued {card.submittedAtIst}.
      </p>
      <div className="ec-fit" style={{ "--ec-scale": scale } as CSSProperties}>
        <button
          type="button"
          className={flipped ? "ec-stage is-flipped" : "ec-stage"}
          aria-label="Flip the card"
          aria-pressed={flipped}
          aria-describedby={summaryId}
          onClick={() => setFlipped((value) => !value)}
        >
          <div className="ec-flip">
            {/* FRONT */}
            <div className="ec-face ec-front" ref={frontRef}>
              <div className="ec-inner" data-crowded={nameSize(card.playerName) || collegeSize(card.college) ? "" : undefined}>
                <Corner suit={look.suit} color={look.suitColor} className="ec-tl" />
                <Corner suit={look.suit} color={look.suitColor} className="ec-br" />
                <div className="ec-head">
                  <img src={CARD_WORDMARK} alt="ENVI Nine" />
                  <span>Certificate of Verification</span>
                </div>
                <div className="ec-art">
                  <div className="ec-rings">
                    <RingLayers list={look.front} size={[236, 236]} viewBox="0 0 300 300" origin="118px 118px" opacity={0.85} />
                  </div>
                  <svg className="ec-disk" width="236" height="236" viewBox="0 0 300 300" role="img" aria-label={`Score ${score} points`}>
                    <circle cx="150" cy="150" r="74" fill="#f6f6f2" stroke="#111114" strokeWidth="1.4" />
                    <circle cx="150" cy="150" r="68" fill="none" stroke={look.front[0].color} strokeWidth="1" strokeDasharray="2 3" />
                    <text x="150" y="168" textAnchor="middle" className="ec-score">
                      {score}
                    </text>
                    <text x="150" y="188" textAnchor="middle" className="ec-points">
                      POINTS
                    </text>
                  </svg>
                  <img className="ec-logo-small" src={CARD_LOGO} alt="" />
                </div>
                {rank ? <div className="ec-ribbon">Rank {rank} · Top three</div> : <div className="ec-ribbon ec-ribbon--plain">Verified player</div>}
                <div className="ec-who">
                  <span className="ec-name" data-size={nameSize(card.playerName)}>
                    {card.playerName}
                  </span>
                  <span className="ec-college" data-size={collegeSize(card.college)}>
                    {card.college}
                  </span>
                </div>
                <div className="ec-foot">
                  <svg
                    className="ec-qr"
                    width="62"
                    height="62"
                    viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <path d={qr.d} />
                  </svg>
                  <div>
                    <span className="ec-code">{code}</span>
                    <span className="ec-date">{card.submittedAtIst}</span>
                    <span className="ec-url">{cardDisplayUrl(card.cardId)}</span>
                  </div>
                </div>
              </div>
            </div>
            {/* BACK */}
            <div className="ec-face ec-back">
              <div className="ec-inner-back">
                <div className="ec-rings">
                  <RingLayers list={look.back} size={[358, 514]} viewBox="0 0 358 514" origin="179px 257px" opacity={0.8} />
                </div>
                <svg className="ec-back-disk" width="358" height="514" viewBox="0 0 358 514" aria-hidden="true">
                  <circle cx="179" cy="257" r="98" fill="#111114" stroke="#b6f24a" strokeWidth="2" />
                </svg>
                <div className="ec-back-word">
                  <div>
                    <img src={CARD_WORDMARK} alt="ENVI Nine" />
                  </div>
                </div>
                <img className="ec-back-logo" src={CARD_LOGO} alt="ENVI 9 logo" />
                <span className="ec-back-suit">{look.suit}</span>
                <span className="ec-back-code">{code}</span>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

/** "No card": an empty outline stamped NOT FOUND. Deliberately not a drawn card. */
export function MissingCard({ fit = "width" }: { fit?: "width" | "contain" }) {
  const { boxRef, scale } = useFitScale(fit);
  return (
    <div className="ec-box" ref={boxRef} data-fit={fit}>
      <div className="ec-fit" style={{ "--ec-scale": scale } as CSSProperties} aria-hidden="true">
        <div className="ec-missing">
          <div className="ec-void">NOT FOUND</div>
        </div>
      </div>
    </div>
  );
}
