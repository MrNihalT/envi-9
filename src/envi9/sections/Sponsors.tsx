import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { Diamond, Pause, Play } from "lucide-react";
import { sponsors, sponsorLogosVisible, type Sponsor } from "../data/sponsors";

const suits = ["♠", "♥", "♦", "♣"];

function SponsorCard({ sponsor, index, copy }: { sponsor: Sponsor; index: number; copy?: boolean }) {
  const card = <>
    <span className="sponsor-card-suit" aria-hidden="true">{suits[index % suits.length]}</span>
    <span className="sponsor-card-logo">{sponsorLogosVisible ? <img src={sponsor.logo} alt={copy ? "" : sponsor.name} loading="lazy" decoding="async" /> : <span className="sponsor-card-name">{sponsor.name}</span>}</span>
    {sponsor.tier && <span className="sponsor-card-tier">{sponsor.tier}</span>}
    {sponsor.url && <span className="sponsor-card-visit" aria-hidden="true"><span>This will redirect to the sponsor site:</span><b>{sponsor.url}</b></span>}
  </>;
  return sponsor.url
    ? <a className="sponsor-card" href={sponsor.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>{card}{!copy && <span className="sr-only"> (opens {sponsor.name} website in a new tab)</span>}</a>
    : <div className="sponsor-card">{card}</div>;
}

/**
 * Sponsors from public/envi9/sponsors/sponsors.json in a CSS marquee (transform only). The list is rendered
 * twice so the loop is seamless; the second copy is hidden from assistive technology and the tab order.
 * Motion stops with the Pause button, while hovered, while a card has keyboard focus (all cards are then laid
 * out so the focused one is visible), and for reduced-motion visitors, who get the static grid.
 */
export function Sponsors() {
  const [paused, setPaused] = useState(false);
  const marquee = useRef<HTMLDivElement>(null);
  const inView = useInView(marquee);
  const style = { "--sponsor-loop": `${Math.max(20, sponsors.length * 3.4)}s` } as CSSProperties;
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
        ? <div className={`sponsor-marquee${paused ? " is-paused" : ""}`} style={style} data-visible={inView}>
            <button type="button" className="sponsor-marquee-toggle" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              <span>{paused ? "Play" : "Pause"}</span><span className="sr-only"> sponsor scrolling</span>
            </button>
            <div ref={marquee} className="sponsor-marquee-window">
              <div className="sponsor-marquee-track">
                <ul className="sponsor-grid" role="list">
                  {sponsors.map((sponsor, index) => <li key={sponsor.name}><SponsorCard sponsor={sponsor} index={index} /></li>)}
                </ul>
                <ul className="sponsor-grid sponsor-marquee-copy" aria-hidden="true">
                  {sponsors.map((sponsor, index) => <li key={sponsor.name}><SponsorCard sponsor={sponsor} index={index} copy /></li>)}
                </ul>
              </div>
            </div>
          </div>
        : <p className="sponsor-prototype">Sponsor announcements are coming soon.</p>}
    </div>
  </section>;
}
