import { Diamond } from "lucide-react";
import { sponsors } from "../data/sponsors";

const suits = ["♠", "♥", "♦", "♣"];

/**
 * Sponsors from public/envi9/sponsors/sponsors.json, as a static grid: every sponsor is visible and reachable
 * without waiting for motion. Each card links to the sponsor site; hover or focus reveals where it leads.
 */
export function Sponsors() {
  return <section id="sponsors" className="sponsors" aria-labelledby="sponsors-title">
    <div className="wrap">
      <div className="sponsor-heading">
        <div>
          <p className="kicker"><Diamond size={13} fill="currentColor" aria-hidden="true" /> THE PARTNERS BEHIND THE PLAY</p>
          <h2 id="sponsors-title">The winning <em>hand.</em></h2>
        </div>
        <p className="sponsor-prototype">With thanks to our sponsors<br/><span>Each card opens the sponsor’s website in a new tab.</span></p>
      </div>

      {sponsors.length
        ? <ul className="sponsor-grid" role="list">
            {sponsors.map((sponsor, index) => {
              const card = <>
                <span className="sponsor-card-suit" aria-hidden="true">{suits[index % suits.length]}</span>
                <span className="sponsor-card-logo"><img src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" /></span>
                {sponsor.tier && <span className="sponsor-card-tier">{sponsor.tier}</span>}
                {sponsor.url && <span className="sponsor-card-visit" aria-hidden="true"><span>This will redirect to the sponsor site:</span><b>{sponsor.url}</b></span>}
              </>;
              return <li key={sponsor.name}>
                {sponsor.url
                  ? <a className="sponsor-card" href={sponsor.url} target="_blank" rel="noopener noreferrer">{card}<span className="sr-only"> (opens {sponsor.name} website in a new tab)</span></a>
                  : <div className="sponsor-card">{card}</div>}
              </li>;
            })}
          </ul>
        : <p className="sponsor-prototype">Sponsor announcements are coming soon.</p>}
    </div>
  </section>;
}
