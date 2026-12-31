import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowUpRight, Bug, LifeBuoy, Mail, Phone, Search, X } from "lucide-react";
import { useModalDialog } from "../components/useModalDialog";
import { emailParts, telOf } from "../data/contacts";
import { deskById, desks, generalDesk, searchPeople, whatsappLink, whatsappNumber, type Desk, type Person } from "../data/supportDirectory";

const eventDesks = desks.filter(desk => !desk.general && !desk.website);
const helpDesks = desks.filter(desk => desk.general || desk.website);
/** Each crew dialog wears one of eight printed palettes, fixed per desk so a team always looks the same. */
const palettes = ["sage", "crimson", "rose", "gold", "plum", "teal", "midnight", "ember"] as const;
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
    <m.div className="support-panel support-panel-modal" data-accent={paletteOf(desk)}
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
    </m.div>
  </dialog>;
}

function DeskEntry({ desk, onChoose }: { desk: Desk; onChoose: (desk: Desk) => void }) {
  const summary = desk.website ? "Broken links and site issues"
    : desk.general ? "Registration, venues and festival enquiries"
    : desk.people.map(person => person.name).join(" · ") || "Crew to be announced";

  return <li>
    <button type="button" className="support-tile" aria-haspopup="dialog" onClick={event => {
      event.currentTarget.focus({ preventScroll: true });
      onChoose(desk);
    }}>
      <span className="support-tile-mark" aria-hidden="true">
        {desk.website ? <Bug size={19} /> : desk.general ? <LifeBuoy size={19} /> : desk.suit}
      </span>
      <span className="support-tile-copy">
        <strong>{desk.title}</strong>
        <span>{summary}</span>
      </span>
      <ArrowUpRight className="support-tile-arrow" size={18} aria-hidden="true" />
    </button>
  </li>;
}

export function Coordinators() {
  const [desk, selectDesk] = useState<Desk | null>(null);
  const [query, setQuery] = useState("");
  const uid = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const searching = query.trim().length > 0;
  const results = searching ? searchPeople(query) : [];

  return (
    <section id="coordinators" className="coordinators" aria-labelledby="coordinators-title">
      <div className="wrap">
        <header className="support-heading">
          <div>
            <p className="kicker">Contact and support</p>
            <h2 id="coordinators-title">Find <em>your crew.</em></h2>
          </div>
          <div className="support-search">
            <label htmlFor={`${uid}-search`} className="sr-only">Search coordinators by name, role or event</label>
            <Search size={19} aria-hidden="true" />
            <input ref={searchInput} id={`${uid}-search`} name="coordinator-search" type="search" value={query} onChange={change => setQuery(change.target.value)}
              placeholder="Search name, role, or event…" autoComplete="off" spellCheck={false} enterKeyHint="search"
              aria-controls={searching ? `${uid}-results` : undefined} />
            {searching && <button type="button" onClick={() => {
              setQuery("");
              searchInput.current?.focus();
            }} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>}
          </div>
        </header>

        <p className="sr-only" role="status">{searching ? `${results.length} matching contacts` : ""}</p>
        {searching ? (
          <div id={`${uid}-results`} className="support-panel support-results" aria-labelledby={`${uid}-results-title`}>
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
          <div className="support-directory" role="region" aria-label="Event and support contacts">
            <div className="support-directory-sheet">
              <h3 id={`${uid}-directory`}>Event coordinators</h3>
              <ul role="list" aria-labelledby={`${uid}-directory`}>
                {eventDesks.map(item => <DeskEntry key={item.id} desk={item} onChoose={selectDesk} />)}
              </ul>
            </div>
            <ul className="support-desks" role="list" aria-label="Festival and website support">
              {helpDesks.map(item => <DeskEntry key={item.id} desk={item} onChoose={selectDesk} />)}
            </ul>
          </div>
        )}
      </div>
      {createPortal(
        <AnimatePresence>{desk && <CrewDialog key="crew-dialog" desk={desk} onClose={() => selectDesk(null)} onGeneralSupport={() => selectDesk(generalDesk)} />}</AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
