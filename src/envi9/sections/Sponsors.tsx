import { Club, Diamond, Heart, Spade } from "lucide-react";

// Illustrative sponsor names and tiers for the prototype. Replace with approved partners.
const partners = [
  { name: "Circuit House", category: "Technology partner", suit: Club, wordmark: "circuit", detail: "HOUSE", tone: "sage" },
  { name: "Paper Lantern", category: "Creative partner", suit: Diamond, wordmark: "paper", detail: "LANTERN", tone: "rose" },
  { name: "Common Ground", category: "Community partner", suit: Heart, wordmark: "common", detail: "GROUND", tone: "gold" },
  { name: "Night Shift", category: "Refreshment partner", suit: Spade, wordmark: "night", detail: "SHIFT", tone: "sage" },
];

export function Sponsors() {
  return <section id="sponsors" className="sponsors" aria-labelledby="sponsors-title">
    <div className="wrap">
      <div className="sponsor-heading">
        <div>
          <p className="kicker"><Diamond size={13} fill="currentColor" aria-hidden="true" /> THE PARTNERS BEHIND THE PLAY</p>
          <h2 id="sponsors-title">The winning <em>hand.</em></h2>
        </div>
        <p className="sponsor-prototype">Prototype sponsors<br/><span>Illustrative names and partnerships.</span></p>
      </div>

      <div className="sponsor-feature-stack">
        <article className="sponsor-feature" aria-label="Nova Works, prototype title sponsor">
          <div className="sponsor-feature-copy">
            <p className="sponsor-tier"><span aria-hidden="true">A ♠</span> Title sponsor</p>
            <h3 className="sponsor-nova">NOVA<span>WORKS</span></h3>
            <p className="sponsor-feature-note">A little backing.<br/><em>A whole lot of possibility.</em></p>
            <span className="sponsor-feature-signoff">ENVI NINE · THE WILD CARD EDITION</span>
          </div>
          <div className="sponsor-ace" aria-hidden="true">
            <span className="sponsor-ace-corner">A<Spade fill="currentColor" /></span>
            <div className="sponsor-ace-seal"><Spade fill="currentColor" /></div>
            <span className="sponsor-ace-script">All in.</span>
            <span className="sponsor-ace-corner sponsor-ace-corner-end">A<Spade fill="currentColor" /></span>
          </div>
        </article>
      </div>

      <div className="sponsor-partner-heading"><h3>In good company.</h3><span aria-hidden="true">♠ &nbsp; ♦ &nbsp; ♣ &nbsp; ♥</span></div>
      <div className="sponsor-marquee">
        <div className="sponsor-marquee-track">
          {[false, true].map(duplicate => <ul key={String(duplicate)} className="sponsor-partners" role="list" aria-label={duplicate ? undefined : "Prototype event partners"} aria-hidden={duplicate ? true : undefined}>
        {partners.map(({ name, category, suit: Suit, wordmark, detail, tone }) => <li key={name}>
          <article className="sponsor-partner" data-tone={tone} aria-label={`${name}, prototype ${category.toLowerCase()}`}>
            <span className="sponsor-partner-suit" aria-hidden="true"><Suit size={19} /></span>
            <h4 className="sponsor-wordmark" aria-label={name}>{wordmark}<span>{detail}</span></h4>
            <p>{category}</p>
          </article>
        </li>)}
          </ul>)}
        </div>
      </div>
    </div>
  </section>;
}
