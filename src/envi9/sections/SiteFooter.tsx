import { ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { CrewCards } from "../comic/asylum/CrewCards";
import { crew } from "../comic/asylum/data/switchboard";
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

const developers = crew.map(member => member.ext.title);
const listNames = (names: string[]) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** Site footer: links, location and credits. */
export function SiteFooter({ children }: { children: import("react").ReactNode }) {
  return <footer role="contentinfo" id="info" className="site-finale" aria-label="ENVI 9 site footer">
    <div className="wrap finale-columns">
      <section className="finale-col finale-brand" aria-label="About ENVI 9">
        <a className="finale-wordmark" href="#top" aria-label="ENVI 9, back to the top"><BrandMark/></a>
        <p>The techfest of the Department of Computer Science, {COLLEGE}, Devagiri, Calicut.</p>
        {socials.length > 0 && <ul className="finale-socials" aria-label="ENVI on social media">
          {socials.map(link => <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={14} aria-hidden="true"/><span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>}
        {/* An Easter egg: nothing on the page says what these cards are. Keep them unlabelled and away from the credit. */}
        {crew.length > 0 && <div className="finale-crew"><CrewCards portal unhurried/></div>}
      </section>

      <nav className="finale-col" aria-labelledby="finale-explore">
        <h2 id="finale-explore" className="finale-heading">Explore</h2>
        <ul className="finale-links">{sectionLinks.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
      </nav>

      <section id="location" className="finale-col finale-visit" aria-labelledby="finale-visit">
        <h2 id="finale-visit" className="finale-heading">Visit</h2>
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
    {children}
  </footer>;
}
