import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Mail, MessageCircle, Phone, Search, X } from "lucide-react";
import { extensions, generalExtension, operatorCount, searchOperators, type Extension, type Line, type Operator, type SearchHit } from "./data/switchboard";
import { Caption } from "./Panels";

/**
 * Contact and support for /comic: an old asylum switchboard. Each extension is a jack printed in its own comic
 * pattern (code, suit, title, how many operators answer); pressing one opens the operator file in a modal with
 * each person's details and contact buttons. A search finds people by name, role or event. No photographs:
 * operators are typed tickets.
 */

/** Comic print patterns for the jacks (styled in comic-book.css). Help and bug desks keep their own. */
const PATTERNS = ["halftone", "stripes", "harlequin", "zigzag", "sunburst", "bendays", "crosshatch", "starfield"] as const;
const patternOf = (ext: Extension, i: number) => ext.kind === "help" ? "checker" : ext.kind === "bug" ? "hazard" : PATTERNS[i % PATTERNS.length];

const icons = { call: Phone, chat: MessageCircle, mail: Mail } as const;
const answered = (count: number) => (count ? `${count} ${count === 1 ? "operator" : "operators"}` : "Line not staffed yet");

function LineButton({ line }: { line: Line }) {
  const Icon = icons[line.kind];
  return <a className={`cb-line cb-line-${line.kind}`} href={line.href} aria-label={line.label}
    {...(line.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
    <Icon aria-hidden="true" size={17} strokeWidth={2.6} />
    <span>{line.kind === "mail" ? line.text.replace("@", "​@") : line.text}</span>
  </a>;
}

/** An operator ticket. With `pattern` (the modal) it is printed: the comic pattern frames a white plate. */
function Ticket({ operator, extensions: on, i, pattern }: { operator: Operator; extensions?: SearchHit["extensions"]; i: number; pattern?: string }) {
  const body = <>
    <p className="cb-op-name">{operator.name}</p>
    {operator.role && <p className="cb-op-role">{operator.role}</p>}
    {on && on.length > 0 && <p className="cb-op-ext">{on.map(ext => `${ext.code} ${ext.title}`).join(" · ")}</p>}
    {operator.lines.length
      ? <div className="cb-op-lines">{operator.lines.map(line => <LineButton key={line.kind} line={line} />)}</div>
      : <p className="cb-op-none">Details coming soon</p>}
  </>;
  return <li className={pattern ? `cb-op cb-op-printed cb-pat cb-pat-${pattern}` : "cb-op"} style={{ rotate: `${[-1.2, .9, -.6, 1.4][i % 4]}deg` }}>
    {pattern ? <div className="cb-op-plate">{body}</div> : body}
  </li>;
}

/** The operator file for one extension: a native modal dialog (focus trap, Escape, focus return, scroll lock). */
function OperatorModal({ ext, pattern, onGeneral, onClose }: { ext: Extension; pattern: string; onGeneral: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion() === true;
  const titleId = useId();

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement;
    node.showModal();
    // Start on the close button: left to the browser, a tall (scrollable) sheet on a phone takes focus itself.
    node.querySelector<HTMLElement>(".cb-switch-sheet-close")?.focus({ preventScroll: true });
    return () => {
      node.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previous = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => { document.body.style.overflow = previous; if (resume) lenis.start(); };
  }, [lenis]);

  return <dialog ref={dialog} className="asy-lightbox cb-switch-modal" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <motion.div className="asy-lightbox-backdrop cb-switch-modal-backdrop" data-lenis-prevent
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section key={ext.id} className={`cb-switch-sheet cb-jack-${ext.kind}`}
        initial={reduced ? false : { opacity: 0, scale: .94, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }}>
        <header className={`cb-switch-sheet-head cb-pat cb-pat-${pattern}`}>
          <span className="cb-jack-plug" aria-hidden="true">{ext.suit}</span>
          <div className="cb-switch-sheet-plate">
            <p className="cb-jack-code">{ext.code}{ext.subtitle !== ext.title && <> · {ext.subtitle}</>}</p>
            <h3 id={titleId} className="cb-switch-sheet-title">{ext.title}</h3>
          </div>
          <button type="button" className="cb-switch-sheet-close" onClick={onClose} aria-label="Close operator file"><X aria-hidden="true" size={22} strokeWidth={3} /></button>
        </header>
        <div className="cb-switch-sheet-body">
          {ext.description && <p className="cb-switch-desc">{ext.description}</p>}
          {ext.operators.length
            ? <>
                <p className="cb-switch-sheet-count">{answered(ext.operators.length)} on this line</p>
                <ul className="cb-ops" role="list">{ext.operators.map((op, i) =>
                  <Ticket key={op.id} operator={op} i={i} pattern={PATTERNS[(PATTERNS.indexOf(pattern as typeof PATTERNS[number]) + 1 + i) % PATTERNS.length]} />)}</ul>
              </>
            : <p className="cb-switch-empty">Operators for {ext.title} will be announced.
                {generalExtension && ext.kind !== "help" && <> Until then, ring <button type="button" onClick={onGeneral}>{generalExtension.code} {generalExtension.title}</button>.</>}
              </p>}
        </div>
      </motion.section>
    </motion.div>
  </dialog>;
}

export function Switchboard() {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const searching = query.trim().length > 0;
  const hits = searching ? searchOperators(query) : [];
  const openExt = extensions.find(ext => ext.id === open) ?? null;

  // From an unstaffed desk or an empty search: show the general help desk's file (the modal swaps its content).
  const ringGeneral = () => {
    if (!generalExtension) return;
    setQuery("");
    setOpen(generalExtension.id);
  };

  return <div className="cb-switch">
    <div className="cb-switch-bar">
      <Caption tone="ink" className="cb-switch-cap">The switchboard · {answered(operatorCount)} on duty</Caption>
      <div className="cb-switch-search">
        <label htmlFor={`${uid}-q`} className="asy-sr">Search operators by name, role or event</label>
        <Search aria-hidden="true" size={18} strokeWidth={2.6} />
        <input ref={input} id={`${uid}-q`} type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Who are you looking for?" autoComplete="off" enterKeyHint="search" aria-controls={searching ? `${uid}-hits` : undefined} />
        {searching && <button type="button" onClick={() => { setQuery(""); input.current?.focus(); }} aria-label="Clear search"><X aria-hidden="true" size={18} strokeWidth={3} /></button>}
      </div>
    </div>
    <p className="asy-sr" role="status">{searching ? `${hits.length} matching ${hits.length === 1 ? "operator" : "operators"}` : ""}</p>

    {searching
      ? <div id={`${uid}-hits`} className="cb-switch-hits">
          {hits.length
            ? <ul className="cb-ops" role="list">{hits.map((hit, i) => <Ticket key={hit.id} operator={hit} extensions={hit.extensions} i={i} />)}</ul>
            : <p className="cb-switch-empty">Nobody by that name on the line.{generalExtension && <> Try another name or event, or ring <button type="button" onClick={ringGeneral}>{generalExtension.code} {generalExtension.title}</button>.</>}</p>}
        </div>
      : <ul className="cb-switch-board" role="list">
          {extensions.map((ext, i) => <li key={ext.id} className={`cb-jack-slot cb-jack-${ext.kind}`} style={{ "--tilt": `${[-.8, .6, -.4, .9][i % 4]}deg` } as CSSProperties}>
            <button type="button" className={`cb-jack cb-pat cb-pat-${patternOf(ext, i)}`} aria-haspopup="dialog" onClick={() => setOpen(ext.id)}>
              <span className="cb-jack-plug" aria-hidden="true">{ext.suit}</span>
              <span className="cb-jack-copy">
                <span className="cb-jack-code">{ext.code}{ext.subtitle !== ext.title && <> · {ext.subtitle}</>}</span>
                <strong className="cb-jack-title">{ext.title}</strong>
                <span className="cb-jack-count">{answered(ext.operators.length)}</span>
              </span>
              <span className="cb-jack-state" aria-hidden="true">Connect</span>
            </button>
          </li>)}
        </ul>}
    {createPortal(<AnimatePresence>
      {openExt && <OperatorModal key="switch-modal" ext={openExt} pattern={patternOf(openExt, extensions.indexOf(openExt))} onGeneral={ringGeneral} onClose={() => setOpen(null)} />}
    </AnimatePresence>, document.body)}
  </div>;
}

/** The hotline panel on the contact page: the festival help desk's operators, and a way to the full board. */
export function HotlineDesk() {
  if (!generalExtension) return null;
  return <>
    <p className="cb-hotline-ext"><span>{generalExtension.code}</span> {generalExtension.title}</p>
    {generalExtension.description && <p className="cb-hotline-desc">{generalExtension.description}</p>}
    {generalExtension.operators.length
      ? <ul className="cb-ops cb-ops-tight" role="list">{generalExtension.operators.map((op, i) => <Ticket key={op.id} operator={op} i={i} />)}</ul>
      : <p className="cb-switch-empty">Operators will be announced.</p>}
    <a className="cb-hotline-more" href="#asy-support">Every event has its own line: open the switchboard</a>
  </>;
}
