import type { CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Mail, Phone, Spade } from "lucide-react";
import { useSideScroll } from "../components/useSideScroll";
import { contacts, emailParts, firstNameOf, initialsOf, telOf } from "../data/contacts";

/**
 * Card styling cycles through the deck: each suit has its own colour, so neighbours never match, and every
 * other card is printed in reverse (dark face, paper footer, mirrored tilt). People come from
 * public/envi9/contactAndSupport/contactAndSupport.json.
 */
const deck = [
  { suit: "♠", accent: "sage", rank: "K" },
  { suit: "♥", accent: "crimson", rank: "Q" },
  { suit: "♦", accent: "rose", rank: "J" },
  { suit: "♣", accent: "gold", rank: "A" },
];

/** Original vector engravings stay sharp on phones without image downloads. */
function CrewEngraving({ accent, initials }: { accent: string; initials: string }) {
  return (
    <svg className="coordinator-engraving" viewBox="0 0 320 340" fill="none" aria-hidden="true">
      <ellipse cx="160" cy="164" rx="109" ry="130" stroke="currentColor" strokeWidth=".8" />
      <ellipse cx="160" cy="164" rx="99" ry="120" stroke="currentColor" strokeWidth=".6" strokeDasharray="2 5" />
      <g stroke="currentColor" strokeWidth=".8" opacity=".6">
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M160 19v19m-3-11h6" transform={`rotate(${i * 15} 160 164)`} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M72 260C27 204 47 129 78 95M248 260c45-56 25-131-6-165" />
        <path d="M55 214c-27-3-29-25-23-37 15 4 23 17 23 37Zm-3-39c-20-11-17-31-8-40 12 9 15 22 8 40Zm8-38c-12-15-7-32 5-38 8 11 6 25-5 38Zm205 77c27-3 29-25 23-37-15 4-23 17-23 37Zm3-39c20-11 17-31 8-40-12 9-15 22-8 40Zm-8-38c12-15 7-32-5-38-8 11-6 25 5 38Z" fill="currentColor" fillOpacity=".12" />
      </g>
      {accent === "sage" && (
        <g className="coordinator-emblem">
          <path d="M160 83c-20 27-64 43-64 77 0 28 36 42 58 15-1 24-7 34-20 42h52c-13-8-19-18-20-42 22 27 58 13 58-15 0-34-44-50-64-77Z" fill="currentColor" />
          <path d="m131 79-12-28 28 12 13-25 13 25 28-12-12 28Z" stroke="currentColor" strokeWidth="2" />
          <path d="M160 107v75m-5-57-29 34m39-34 29 34" stroke="var(--team-ink)" strokeWidth="1.3" />
        </g>
      )}
      {accent === "rose" && (
        <g className="coordinator-emblem">
          <path d="m160 74 66 78-66 80-66-80Z" fill="currentColor" />
          <path d="m160 90 51 62-51 64-51-64Z" stroke="var(--team-ink)" />
          <path d="m160 90-18 62 18 64 18-64Zm-51 62h102" stroke="var(--team-ink)" />
          <path d="M125 70c-21-37-44-13-27 2m97-2c21-37 44-13 27 2M160 44v17m-8-8h16" stroke="currentColor" strokeWidth="2" />
        </g>
      )}
      {accent === "gold" && (
        <g className="coordinator-emblem">
          <path d="M160 87c-34 0-42 36-22 52-35-22-65 5-49 32 12 21 41 17 60-1-1 23-7 37-20 47h62c-13-10-19-24-20-47 19 18 48 22 60 1 16-27-14-54-49-32 20-16 12-52-22-52Z" fill="currentColor" />
          <path d="M160 107v88m-5-40-36 7m46-7 36 7" stroke="var(--team-ink)" strokeWidth="1.3" />
          <path d="m160 47 6 12 13 2-10 9 2 13-11-6-11 6 2-13-10-9 13-2Z" stroke="currentColor" strokeWidth="1.5" />
        </g>
      )}
      <path d="m79 239 19 10-4 38 66-8 66 8-4-38 19-10-81 8Z" fill="var(--team-ink)" stroke="currentColor" strokeWidth="1.5" />
      <path d="m103 255 57-5 57 5m-111 24 54-6 54 6" stroke="currentColor" strokeOpacity=".5" />
      <text x="160" y="272" textAnchor="middle" fill="currentColor" className="coordinator-engraving-initials">{initials}</text>
      <path d="m145 309 15-8 15 8-15 8Z" stroke="currentColor" />
    </svg>
  );
}

export function Coordinators() {
  const { ref: deckRef, state, step } = useSideScroll<HTMLDivElement>();
  if (!contacts.length) return null;
  return (
    <section id="coordinators" className="coordinators" aria-labelledby="coordinators-title">
      <div className="wrap">
        <div className="coordinator-heading">
          <div>
            <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> THE PEOPLE BEHIND ENVI</p>
            <h2 id="coordinators-title">The wild card <em>crew.</em></h2>
          </div>
          <div className="coordinator-intro">
            <p>Different hands.{" "}<br />One unforgettable show.</p>
            <span>Contact and support for ENVI 9.</span>
          </div>
        </div>
        {/* More than four people always form a hand that scrolls sideways; fewer only do so below 1280px. */}
        <div className="coordinator-deck-bar" hidden={!state.scrollable}>
          <p className="coordinator-deck-hint" aria-hidden="true"><span>♠</span> Swipe through the deck <span>→</span></p>
          <div className="coordinator-deck-buttons">
            <button type="button" onClick={() => step(-1)} disabled={state.start} aria-label="Previous card"><ChevronLeft size={20} aria-hidden="true" /></button>
            <button type="button" onClick={() => step(1)} disabled={state.end} aria-label="Next card"><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <div ref={deckRef} className={`coordinator-deck${contacts.length > 4 ? " coordinator-deck-always" : ""}`} role="region" aria-label="Contact and support cards" tabIndex={0}>
        <ul className="coordinator-grid" role="list" style={{ "--crew-count": Math.min(contacts.length, 4) } as CSSProperties}>
          {contacts.map((person, index) => {
            const card = deck[index % deck.length];
            const initials = initialsOf(person.name);
            const autograph = person.name === "Muhammed Anas O." ? "Anas" : firstNameOf(person.name);
            const titleId = `crew-${index}`;
            return (
              <li key={`${person.name}-${index}`}>
                <article className="coordinator-card" data-accent={card.accent} data-face={index % 2 ? "ink" : "paper"} aria-labelledby={titleId}>
                  <div className="coordinator-art">
                    <div className="coordinator-filehead" aria-hidden="true"><span>ENVI / NINE</span><span>THE CREW COLLECTION</span></div>
                    <div className="coordinator-print">
                      <span className="coordinator-corner" aria-hidden="true">{card.rank}<i>{card.suit}</i></span>
                      <span className="coordinator-corner coordinator-corner-end" aria-hidden="true">{card.rank}<i>{card.suit}</i></span>
                      {person.image
                        ? <img className="coordinator-photo" src={person.image} alt={`Portrait of ${person.name}`} loading="lazy" decoding="async" width={500} height={600} />
                        : <CrewEngraving accent={card.accent} initials={initials} />}
                    </div>
                    <span className="coordinator-side-note" aria-hidden="true">A LITTLE CHAOS. A LOT OF CARE.</span>
                    <span className="coordinator-autograph" data-long={autograph.length > 7 || undefined} aria-hidden="true">{autograph}<i>✳</i></span>
                  </div>
                  <div className="coordinator-profile">
                    {person.role && <p className="coordinator-role"><span aria-hidden="true">{card.suit}</span>{person.role}</p>}
                    <h3 id={titleId}>{person.name}</h3>
                    {(person.email || person.phone) && (
                      <ul className="coordinator-links">
                        {person.email && <li><a href={`mailto:${person.email}`}><Mail size={15} aria-hidden="true" /><span className="sr-only">Email {person.name}: </span>{emailParts(person.email)[0]}<wbr />{emailParts(person.email)[1]}</a></li>}
                        {person.phone && <li><a href={`tel:${telOf(person.phone)}`}><Phone size={15} aria-hidden="true" /><span className="sr-only">Call {person.name}: </span>{person.phone}</a></li>}
                      </ul>
                    )}
                    <span className="coordinator-paper-suit" aria-hidden="true">{card.suit}</span>
                  </div>
                  <div className="coordinator-contact">
                    <span>{person.email || person.phone ? "Reach out for help with ENVI 9" : "Contact details coming soon"}</span>
                    <span className="coordinator-seal" aria-hidden="true">E<span>9</span></span>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        </div>
        <p className="coordinator-colophon"><span aria-hidden="true">♠ &nbsp; ♦</span> The people make the magic. <span aria-hidden="true">♣ &nbsp; ♥</span></p>
      </div>
    </section>
  );
}
