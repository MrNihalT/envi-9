import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Mail, Phone, Search, Spade, X } from "lucide-react";
import { emailParts, telOf } from "../data/contacts";
import { deskById, desks, generalDesk, searchPeople, whatsappLink, whatsappNumber, type Desk, type Person } from "../data/supportDirectory";

/**
 * Contact and support, event first: pick an event tile to open its coordinators, or search everyone at once.
 * Tiles reuse the crew palettes (sage, crimson, rose, gold, plum, teal, midnight, ember) and suit patterns.
 * Data: events.json `coordinators` + public/envi9/contactAndSupport/contactAndSupport.json (see supportDirectory.ts).
 */
const palettes = ["sage", "crimson", "rose", "gold", "plum", "teal", "midnight", "ember"];
const paletteOf = (desk: Desk) => (desk.general ? "gold" : desk.website ? "plum" : palettes[desks.indexOf(desk) % palettes.length]);
const countLabel = (count: number) => (count ? `${count} ${count === 1 ? "contact" : "contacts"}` : "Crew to be announced");

/** A chat bubble with a handset: marks a number that opens WhatsApp. */
function ChatIcon() {
  return <svg className="support-chat-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 20.5l1.3-4.1A8.6 8.6 0 1 1 8 19.4z" />
    <path d="M9.2 8.4c.2-.5.5-.6.9-.6h.4l.9 2.1-.7.8c.5 1 1.3 1.8 2.3 2.3l.8-.7 2.1.9v.4c0 .4-.1.7-.6.9-.6.3-1.4.4-2.3 0a7.4 7.4 0 0 1-3.8-3.8c-.4-.9-.3-1.7 0-2.3z" fill="currentColor" stroke="none" />
  </svg>;
}

/** `desk` is the event this row is shown under; it decides what the WhatsApp message asks about. */
function PersonRow({ person, desk, showDesks }: { person: Person; desk: Desk | undefined; showDesks?: boolean }) {
  const whatsapp = whatsappLink(person, desk);
  // Dial the full international number when it is known, so a local number also works from abroad.
  const number = person.phone ? whatsappNumber(person.phone) : null;
  const tel = person.phone ? (number ? `+${number}` : telOf(person.phone)) : null;
  return (
    <li className="support-person">
      <div className="support-person-id">
        <h4>{person.name}</h4>
        {person.role && <p>{person.role}</p>}
        {showDesks && <p className="support-person-desks">{person.desks.map(id => deskById.get(id)?.title).filter(Boolean).join(" · ")}</p>}
      </div>
      <ul className="support-actions" aria-label={`Contact ${person.name}`}>
        {tel && <li><a className="support-action support-action-call" href={`tel:${tel}`}>
          <Phone size={18} aria-hidden="true" /><span className="sr-only">Call {person.name} on </span>
          <span className="support-action-text"><span>{person.phone}</span><small aria-hidden="true">Phone call</small></span>
        </a></li>}
        {whatsapp && <li><a className="support-action support-action-chat" href={whatsapp} target="_blank" rel="noopener noreferrer">
          <ChatIcon /><span className="sr-only">Message {person.name} on </span>
          <span className="support-action-text"><span>WhatsApp</span><small aria-hidden="true">Message ready</small></span>
          <span className="sr-only"> (opens WhatsApp with a message ready to send)</span>
        </a></li>}
        {person.email && <li><a className="support-action support-action-mail" href={`mailto:${person.email}`}>
          <Mail size={17} aria-hidden="true" /><span className="sr-only">Email {person.name} at </span><span>{emailParts(person.email)[0]}<wbr />{emailParts(person.email)[1]}</span>
        </a></li>}
        {!person.phone && !person.email && <li className="support-action-none">Details coming soon</li>}
      </ul>
    </li>
  );
}

export function Coordinators() {
  const [selected, setSelected] = useState(generalDesk.id);
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const searching = query.trim().length > 0;
  const results = searching ? searchPeople(query) : [];
  const desk = deskById.get(selected) ?? generalDesk;

  const choose = (id: string) => {
    setSelected(id);
    setQuery("");
    // On the stacked (narrow) layout the panel sits below the grid: bring it into view.
    const panel = panelRef.current;
    if (!panel || !window.matchMedia("(max-width: 1099px)").matches) return;
    requestAnimationFrame(() => {
      const top = panel.getBoundingClientRect().top;
      if (top < 60 || top > window.innerHeight * .55) {
        if (lenis) lenis.scrollTo(panel, { offset: -72, immediate: !!reduce });
        else panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    });
  };

  const fade = reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: .18, ease: "easeOut" as const } };

  return (
    <section id="coordinators" className="coordinators" aria-labelledby="coordinators-title">
      <div className="wrap">
        <div className="support-heading">
          <div>
            <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> CONTACT AND SUPPORT</p>
            <h2 id="coordinators-title">Lost? Find <em>your crew.</em></h2>
          </div>
          <p className="support-intro">Pick your event to see who runs it, or search any name. Call them, or message them on WhatsApp.</p>
        </div>

        <div className="support-search">
          <label htmlFor={`${uid}-search`} className="sr-only">Search coordinators by name, role or event</label>
          <Search size={20} aria-hidden="true" />
          <input id={`${uid}-search`} type="search" value={query} onChange={change => setQuery(change.target.value)}
            placeholder="Search a name, role or event" autoComplete="off" enterKeyHint="search" aria-controls={panelId} />
          {searching && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>}
        </div>

        <div className="support-layout">
          <nav className="support-directory" aria-label="Events">
            <ul role="list">
              {desks.map(item => (
                <li key={item.id}>
                  <button type="button" className="support-tile" data-accent={paletteOf(item)} data-desk={item.general ? "general" : item.website ? "website" : undefined}
                    aria-pressed={!searching && item.id === desk.id} aria-controls={panelId} onClick={() => choose(item.id)}>
                    <span className="support-tile-suit" aria-hidden="true">{item.suit}</span>
                    <span className="support-tile-kind">{item.general ? "Everything else" : item.website ? "Website trouble" : item.kind}</span>
                    <strong>{item.title}</strong>
                    <span className="support-tile-count" data-empty={item.people.length ? undefined : ""}>{countLabel(item.people.length)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div ref={panelRef} id={panelId} className="support-panel" data-accent={searching ? "midnight" : paletteOf(desk)}
            role="region" aria-live="polite" aria-labelledby={`${uid}-panel-title`}>
            <AnimatePresence mode="wait" initial={false}>
              {searching ? (
                <motion.div key="search" {...fade}>
                  <header className="support-panel-head">
                    <span className="support-panel-suit" aria-hidden="true">✦</span>
                    <p className="support-panel-kind">Search results</p>
                    <h3 id={`${uid}-panel-title`}>{results.length ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : "No one found"}</h3>
                    <p className="support-panel-text">for “{query.trim()}”</p>
                  </header>
                  {results.length
                    ? <ul className="support-people" role="list">{results.map(person => <PersonRow key={person.id} person={person} desk={deskById.get(person.desks[0])} showDesks />)}</ul>
                    : <p className="support-empty">Try a first name or an event such as “debate”, or ask <button type="button" onClick={() => choose(generalDesk.id)}>General support</button>.</p>}
                </motion.div>
              ) : (
                <motion.div key={desk.id} {...fade}>
                  <header className="support-panel-head">
                    <span className="support-panel-suit" aria-hidden="true">{desk.suit}</span>
                    <p className="support-panel-kind">{desk.kind}</p>
                    <h3 id={`${uid}-panel-title`}>{desk.title}</h3>
                    {desk.description && <p className="support-panel-text">{desk.description}</p>}
                    <p className="support-panel-count">{countLabel(desk.people.length)}</p>
                  </header>
                  {desk.people.length
                    ? <ul className="support-people" role="list">{desk.people.map(person => <PersonRow key={person.id} person={person} desk={desk} />)}</ul>
                    : <p className="support-empty">Coordinators for {desk.title} will be listed here soon. Until then, <button type="button" onClick={() => choose(generalDesk.id)}>General support</button> can help.</p>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
