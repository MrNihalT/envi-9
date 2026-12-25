import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { dealRogues } from "../../data/rogueCards";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import type { CardData } from "../types";
import { shortCode } from "./cardStyle";
import { ExploreFestLink } from "../../components/ExploreFestLink";
import { CardActions } from "./CardActions";
import { CardChallenge } from "./CardChallenge";
import { AREA, areasOf, artFor, dealDeck, type FactKey, type Shape } from "./factDeck";
import { CARD_WORDMARK, EnviCard, MissingCard } from "./EnviCard";
import { cardIdFromPath, cardVerifyUrl } from "./links";
import { useCard } from "./useCard";
import "./card-ui.css";

const format = (value: number) => value.toLocaleString("en-IN");

/** Laptops and larger: the page fits one screen, and the card scales to the height it is given. */
const ONE_SCREEN = "(min-width: 1024px) and (min-height: 560px)";
/** Phones narrower than 360 px deal the facts three to a row instead of four. */
const NARROW_DECK = "(max-width: 359px)";
function useMedia(media: string) {
  const [match, setMatch] = useState(() => matchMedia(media).matches);
  useEffect(() => {
    const query = matchMedia(media);
    const update = () => setMatch(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [media]);
  return match;
}

const SUITS = ["♠", "♥", "♣", "♦"];
/** Long values (colleges reach 120 characters) step their type down so a fact card grows as little as possible. */
const lengthClass = (text: string) => (text.length > 60 ? "is-xlong" : text.length > 22 ? "is-long" : undefined);
/** Per fact: the score steps down once it passes six characters ("12,450"); names leave the comic face past 30. */
const factClass = (key: string, value: string) => {
  if (key === "score") return value.length > 6 ? "cv-score is-long" : "cv-score";
  if (key === "player") return value.length > 30 ? "is-xlong" : value.length > 16 ? "is-long" : undefined;
  return lengthClass(value);
};

/** Arkham photographs pinned beside the facts like case evidence. Decorative: captions are original, not claims. */
const EVIDENCE = [
  { src: "/images/characters/60a8baed01d6bdfe18e0b601d0d30656.webp", note: "Filed at Arkham" },
  { src: "/images/characters/5a9437655d71a22168aa1ca837fc6b47.webp", note: "Last seen: the manor" },
  { src: "/images/characters/0bff5e1d739f7beaa94b6aa55e924e7c.webp", note: "City sign, midnight" },
];
const rankText = (rank: number | null | undefined) => (rank ? `#${rank}` : "not in the top three");

/**
 * The verified facts. Laptops and tablets read them as a ledger; phones deal them as a deck of cards whose layout
 * (`layout`), card shapes and art change on every visit.
 */
function CardFacts({ card, layout, shapes, art }: {
  card: CardData;
  layout: string[];
  shapes: Record<string, Shape>;
  art: Record<string, string>;
}) {
  const facts: { key: FactKey; label: string; value: string }[] = [
    { key: "player", label: "Player", value: card.playerName },
    { key: "college", label: "College", value: card.college },
    { key: "score", label: "Score", value: format(card.score) },
    { key: "now", label: "Rank now", value: rankText(card.currentRank) },
    { key: "issued-rank", label: "Rank when issued", value: rankText(card.issuedRank) },
    ...(card.submittedAtIst ? [{ key: "issued" as const, label: "Issued", value: card.submittedAtIst }] : []),
    { key: "code", label: "Card code", value: shortCode(card.cardId) },
  ];
  const present = new Set<string>(facts.map(({ key }) => AREA[key]));
  return (
    <div className="cv-deck">
      <dl className="cv-facts" style={{ "--areas": areasOf(layout, present) } as CSSProperties}>
        {facts.map(({ key, label, value }, index) => (
          <div
            key={key}
            className="cv-fact"
            data-k={key}
            data-shape={shapes[AREA[key]]}
            data-suit={SUITS[index % 4]}
            style={{ "--area": AREA[key], "--art": `url("${art[AREA[key]]}")` } as CSSProperties}
          >
            <dt>
              <span className="cv-suit" aria-hidden="true">{SUITS[index % 4]}</span>
              {label}
            </dt>
            <dd className={factClass(key, value)}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Sets (or adds) one meta tag. setAttribute keeps player text as plain text. */
function setMeta(attribute: "name" | "property", key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.setAttribute("content", content);
}

/**
 * /card/:cardId: the public check for a certificate card. The card is always redrawn from the scoreboard's record,
 * so an edited screenshot or a made-up ID shows up at once. It proves the score is in ENVI's records, nothing more.
 */
export function CardVerifyPage() {
  const cardId = cardIdFromPath(location.pathname);
  const { state, retry } = useCard(cardId);
  const frontRef = useRef<HTMLDivElement>(null);
  const oneScreen = useMedia(ONE_SCREEN);
  const narrowDeck = useMedia(NARROW_DECK);
  const fit = oneScreen ? "contain" : "width";
  // One deal per visit: the challenge hand, and the phone deck's layout and art (a new layout on every refresh).
  const hand = useMemo(() => dealRogues(5), []);
  const deck = useMemo(() => dealDeck(), []);
  const layout = narrowDeck ? deck.layout3 : deck.layout4;
  const { shapes, art } = useMemo(() => artFor(layout, deck), [layout, deck]);

  useEffect(() => {
    const card = state.kind === "ok" ? state.card : null;
    const title = card ? `${card.playerName} · ENVI 9 certificate` : "ENVI 9 certificate check";
    document.title = title;
    // A player's certificate is shared on purpose but stays out of search results (robots.txt also disallows /card/).
    setMeta("name", "robots", "noindex, nofollow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:type", "website");
    setMeta("name", "twitter:card", "summary");
    if (card) {
      const description = `${format(card.score)} points · verified against ENVI 9 records.`;
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
      setMeta("property", "og:url", cardVerifyUrl(card.cardId));
    }
  }, [state]);

  const card = state.kind === "ok" ? state.card : null;

  return (
    <div className="cv">
      <header className="cv-top">
        <a className="cv-home" href="/">
          <img src={CARD_WORDMARK} alt="ENVI Nine, home" />
        </a>
        <ExploreFestLink />
      </header>

      <main className="cv-main">
        <section className="cv-card-col" aria-label="Certificate">
          {state.kind === "ok" && card ? (
            <div className="cv-banner" data-tone="ok" role="status">
              <strong>Verified · matches ENVI records</strong>
              <span>
                Current rank: {rankText(card.currentRank)}. Score {format(card.score)} confirmed.
              </span>
            </div>
          ) : state.kind === "notfound" ? (
            <div className="cv-banner" data-tone="bad" role="alert">
              <strong>No card with this ID.</strong>
              <span>This certificate was not issued by ENVI 9.</span>
            </div>
          ) : state.kind === "error" ? (
            <div className="cv-banner" data-tone="warn" role="alert">
              <strong>Couldn't check this card.</strong>
              <span>{state.message}</span>
              <button type="button" className="ca-btn cv-retry" onClick={() => void retry()}>
                Retry
              </button>
            </div>
          ) : (
            <div className="cv-banner" data-tone="wait" role="status">
              <strong>Checking ENVI records…</strong>
              <span>The card is redrawn from the scoreboard, not from the link.</span>
            </div>
          )}

          <div className="cv-card">
            {card ? (
              <EnviCard card={card} frontRef={frontRef} fit={fit} />
            ) : state.kind === "notfound" ? (
              <MissingCard fit={fit} />
            ) : (
              <div className="cv-ghost" aria-hidden="true" data-loading={state.kind === "loading" || undefined} />
            )}
          </div>
          {card && <p className="cv-flip">Tap the card to flip it</p>}
        </section>

        <section className="cv-info">
          <h1 className="cv-title">Certificate check</h1>
          {(state.kind === "ok" || state.kind === "notfound") && <CardChallenge card={card} hand={hand} />}
          {card && <CardFacts card={card} layout={layout} shapes={shapes} art={art} />}
          <div className="cv-close">
            <div className="cv-close-text">
              <p className="cv-help">
                Compare this card with the one you were shown. If the score or name differs, the shared image was edited.
              </p>
              {state.kind === "notfound" && (
                <p className="cv-help">Check the link, or scan the card's QR code again. Real ENVI 9 cards always open here with a green banner.</p>
              )}
              {card && <CardActions card={card} frontRef={frontRef} className="cv-actions" />}
            </div>
            <div className="cv-evidence" aria-hidden="true">
              {EVIDENCE.map(({ src, note }, index) => (
                <figure key={src} className="cv-pin" style={{ "--tilt": `${[-4, 3, -2][index]}deg` } as CSSProperties}>
                  <img src={src} alt="" loading="lazy" decoding="async" />
                  <figcaption>{note}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="cv-foot">
        <p className="cv-foot-line">Arkham is open. The scoreboard is waiting.</p>
        <nav className="cv-foot-links" aria-label="ENVI 9">
          <a href="/">ENVI 9 home</a>
          <a href="/mad-shot">Play Mad Shot</a>
          <a href="/events">Events</a>
        </nav>
      </footer>
    </div>
  );
}
