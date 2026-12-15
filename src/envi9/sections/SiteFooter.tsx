import { ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { contacts } from "../data/contacts";
import { socials } from "../data/socials";

const COLLEGE = "St. Joseph’s College (Autonomous)";
const MAP_QUERY = "St. Joseph's College Devagiri Calicut";
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`;

/** The page's own sections, in reading order. */
const sectionLinks = [
  { href: "#hall", label: "Experience" },
  { href: "#event-files", label: "Event files" },
  { href: "#schedule", label: "Schedule" },
  { href: "#past-events", label: "Archive" },
  { href: "#coordinators", label: "Contact & support" },
  { href: "#sponsors", label: "Sponsors" },
  { href: "#location", label: "Visit" },
];

const isDeveloper = (role: string) => /developer/i.test(role);
// The site's developers are credited in the base line; everyone else is reached through Contact & support.
const developers = contacts.filter(person => isDeveloper(person.role)).map(person => person.name);
const listNames = (names: string[]) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const suits = ["♠", "♥", "♣"];

/** Closing scene and site footer: a final call to the events, then links, location and credits. */
export function SiteFooter() {
  return <footer id="info" className="site-finale" aria-labelledby="finale-title">
    <div className="finale-stage">
      <div className="wrap finale-stage-inner">
        <div className="finale-copy">
          <p className="finale-kicker"><span aria-hidden="true">♦</span> ENVI 9 · The wild card edition</p>
          <h2 id="finale-title" className="finale-title">The gates<br/><em>are open.</em></h2>
          <p className="finale-lead">The next move is yours.</p>
          <div className="finale-actions">
            <a className="finale-button finale-button-primary" href="#event-files">Browse the event files <ArrowUpRight size={18} aria-hidden="true"/></a>
            <a className="finale-button" href="#schedule">See the schedule</a>
          </div>
        </div>
        <div className="finale-hand" aria-hidden="true">
          {suits.map((suit, index) => <span key={suit} className={`finale-card finale-card-${index + 1}`}><b>{suit}</b><i>{suit}</i></span>)}
          <span className="finale-card finale-card-joker"><b>J</b><i>★</i><small>The wild card</small></span>
        </div>
      </div>
    </div>

    <div className="wrap finale-columns">
      <section className="finale-col finale-brand" aria-label="About ENVI 9">
        <a className="finale-wordmark" href="#top" aria-label="ENVI 9, back to the top"><BrandMark/></a>
        <p>The techfest of the Department of Computer Science, {COLLEGE}, Devagiri, Calicut.</p>
        {socials.length > 0 && <ul className="finale-socials" aria-label="ENVI on social media">
          {socials.map(link => <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={14} aria-hidden="true"/><span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>}
      </section>

      <nav className="finale-col" aria-labelledby="finale-explore">
        <h3 id="finale-explore" className="finale-heading">Explore</h3>
        <ul className="finale-links">{sectionLinks.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
      </nav>

      <section id="location" className="finale-col finale-visit" aria-labelledby="finale-visit">
        <h3 id="finale-visit" className="finale-heading">Visit</h3>
        <address>
          <strong>Department of Computer Science</strong><br/>{COLLEGE}<br/>Devagiri, Calicut, Kerala
        </address>
        <div className="finale-map">
          <iframe title={`Map of ${COLLEGE}, Devagiri, Calicut`} src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
        </div>
        <a className="finale-map-link" href={mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={15} aria-hidden="true"/>Open in Google Maps<span className="sr-only"> (opens in a new tab)</span></a>
      </section>
    </div>

    <div className="wrap finale-base">
      <p>© {new Date().getFullYear()} Department of Computer Science, {COLLEGE}, Devagiri.</p>
      {developers.length > 0 && <p>Website by {listNames(developers).replace(/\.?$/, ".")}</p>}
      <a className="finale-top" href="#top">Back to top <ArrowUp size={15} aria-hidden="true"/></a>
    </div>
  </footer>;
}
