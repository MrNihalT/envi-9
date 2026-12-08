import { Spade } from "lucide-react";

// Prototype profiles. Replace these records with the organizer-approved team.
const coordinators = [
  { name: "Arjun Menon", initials: "AM", role: "Festival coordinator", brief: "Bringing the entire ENVI experience together.", suit: "♠", accent: "sage" },
  { name: "Diya Nair", initials: "DN", role: "Programme coordinator", brief: "The people, the events, and everything in between.", suit: "♦", accent: "rose" },
  { name: "Rohan Mathew", initials: "RM", role: "Student coordinator", brief: "Keeping the crew connected and the festival moving.", suit: "♣", accent: "gold" },
];

export function Coordinators() {
  return <section id="coordinators" className="coordinators" aria-labelledby="coordinators-title">
    <div className="wrap">
      <div className="coordinator-heading">
        <div>
          <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> THE PEOPLE BEHIND ENVI</p>
          <h2 id="coordinators-title">The wild card <em>crew.</em></h2>
        </div>
        <p className="coordinator-preview">Prototype team<br/><span>Names and roles are illustrative.</span></p>
      </div>
      <ul className="coordinator-grid" role="list">
        {coordinators.map(person => <li key={person.name}>
          <article className="coordinator-card" data-accent={person.accent} aria-label={`${person.name}, ${person.role}, prototype profile`}>
            <div className="coordinator-art" aria-hidden="true">
              <div className="coordinator-filehead"><span>ENVI NINE</span><span>BACKSTAGE / CREW</span></div>
              <span className="coordinator-corner">K<i>{person.suit}</i></span>
              <span className="coordinator-corner coordinator-corner-end">K<i>{person.suit}</i></span>
              <div className="coordinator-orbit" />
              <span className="coordinator-art-suit">{person.suit}</span>
              <div className="coordinator-monogram"><span>{person.initials}</span><i>{person.suit}</i></div>
              <span className="coordinator-autograph">{person.name.split(" ")[0]}</span>
              <span className="coordinator-stamp">THE WILD CARD EDITION</span>
            </div>
            <div className="coordinator-profile">
              <p className="coordinator-role">{person.role}</p>
              <h3>{person.name}</h3>
              <p className="coordinator-brief">{person.brief}</p>
              <span className="coordinator-paper-suit" aria-hidden="true">{person.suit}</span>
            </div>
            <div className="coordinator-contact"><span>Contact details coming soon</span><span aria-hidden="true">{person.suit}</span></div>
          </article>
        </li>)}
      </ul>
    </div>
  </section>;
}
