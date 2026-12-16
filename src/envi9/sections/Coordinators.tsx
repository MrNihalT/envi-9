import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Bug, Mail, Phone, Search, Spade, X } from "lucide-react";
import { useModalDialog } from "../components/useModalDialog";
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
          <span>{person.phone}</span>
        </a></li>}
        {whatsapp && <li><a className="support-action support-action-chat" href={whatsapp} target="_blank" rel="noopener noreferrer">
          <ChatIcon /><span className="sr-only">Message {person.name} on </span>
          <span>WhatsApp</span>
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

function CrewDialog({ desk, onClose, onGeneralSupport }: { desk: Desk; onClose: () => void; onGeneralSupport: () => void }) {
  const dialog = useModalDialog();
  const close = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    close.current?.focus({ preventScroll: true });
  }, [desk.id]);

  return <dialog ref={dialog} className="support-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div className="support-panel support-panel-modal" data-accent={paletteOf(desk)}
      initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, y: 6 }} transition={{ duration: reduced ? 0 : .18 }}>
      <button ref={close} type="button" className="support-close" onClick={onClose} aria-label="Close crew contacts"><X size={21} aria-hidden="true" /></button>
      <header className="support-panel-head">
        <span className="support-panel-suit" aria-hidden="true">{desk.suit}</span>
        {desk.kind !== desk.title && <p className="support-panel-kind">{desk.kind}</p>}
        <h3 id={titleId}>{desk.title}</h3>
        {desk.description && <p className="support-panel-text">{desk.description}</p>}
      </header>
      <div className="support-panel-scroll" data-lenis-prevent>
        {desk.people.length
          ? <ul className="support-people" role="list">{desk.people.map(person => <PersonRow key={person.id} person={person} desk={desk} />)}</ul>
          : <p className="support-empty">Coordinators for {desk.title} will be announced. In the meantime, contact <button type="button" onClick={onGeneralSupport}>General support</button>.</p>}
      </div>
    </motion.div>
  </dialog>;
}

export function Coordinators() {
  const [desk, selectDesk] = useState<Desk | null>(null);
  const [query, setQuery] = useState("");
  const uid = useId();
  const searching = query.trim().length > 0;
  const results = searching ? searchPeople(query) : [];

  return (
    <section id="coordinators" className="coordinators" aria-labelledby="coordinators-title">
      <div className="wrap">
        <div className="support-heading">
          <div>
            <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> CONTACT AND SUPPORT</p>
            <h2 id="coordinators-title">Lost? Find <em>your crew.</em></h2>
          </div>
          <p className="support-intro">Pick an event to find its coordinators, or search by name.</p>
        </div>

        <div className="support-search">
          <label htmlFor={`${uid}-search`} className="sr-only">Search coordinators by name, role or event</label>
          <Search size={20} aria-hidden="true" />
          <input id={`${uid}-search`} type="search" value={query} onChange={change => setQuery(change.target.value)}
            placeholder="Search a name, role or event" autoComplete="off" enterKeyHint="search"
            aria-controls={searching ? `${uid}-results` : undefined} />
          {searching && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>}
        </div>

        <p className="sr-only" role="status">{searching ? `${results.length} matching contacts` : ""}</p>
        {searching ? (
          <div id={`${uid}-results`} className="support-panel support-results" data-accent="midnight" aria-labelledby={`${uid}-results-title`}>
            <header className="support-panel-head">
              <p className="support-panel-kind">Search results</p>
              <h3 id={`${uid}-results-title`}>{results.length ? countLabel(results.length) : "No one found"}</h3>
            </header>
            {results.length
              ? <ul className="support-people" role="list">{results.map(person => <PersonRow key={person.id} person={person} desk={deskById.get(person.desks[0])} showDesks />)}</ul>
              : <p className="support-empty">Try another name or event, or contact <button type="button" aria-haspopup="dialog" onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                selectDesk(generalDesk);
              }}>General support</button>.</p>}
          </div>
        ) : (
          <nav className="support-directory" aria-label="Event and support contacts">
            <ul role="list">
              {desks.map(item => (
                <li key={item.id}>
                  <button type="button" className="support-tile" data-accent={paletteOf(item)} data-desk={item.website ? "website" : undefined}
                    aria-haspopup="dialog" onClick={event => {
                      event.currentTarget.focus({ preventScroll: true });
                      selectDesk(item);
                    }}>
                    <span className="support-tile-mark" aria-hidden="true">{item.website ? <Bug size={18} /> : item.suit}</span>
                    <span className="support-tile-kind">{item.kind === item.title ? "Event crew" : item.kind}</span>
                    <strong>{item.title}</strong>
                    <span className="support-tile-detail">
                      {item.website ? "Broken links and site issues" : item.general ? "Registration, venues and more"
                        : item.people.slice(0, 2).map(person => person.name).join(" · ")}
                    </span>
                    <span className="support-tile-footer">
                      <span className="support-tile-count">{countLabel(item.people.length)}</span>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      {createPortal(
        <AnimatePresence>{desk && <CrewDialog key="crew-dialog" desk={desk} onClose={() => selectDesk(null)} onGeneralSupport={() => selectDesk(generalDesk)} />}</AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
