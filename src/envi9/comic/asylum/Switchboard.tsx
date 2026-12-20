import { useId, useRef, useState, type CSSProperties } from "react";
import { Mail, MessageCircle, Phone, Search, X } from "lucide-react";
import { extensions, generalExtension, operatorCount, searchOperators, type Extension, type Line, type Operator, type SearchHit } from "./data/switchboard";
import { Caption } from "./Panels";

/**
 * Contact and support for /comic: an old asylum switchboard. Each extension is a jack (code, suit, title, how
 * many operators answer); opening one unfolds its operator file in place, so phones never jump to a separate
 * panel. A search finds people by name, role or event. No photographs: operators are typed tickets.
 */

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

function Ticket({ operator, extensions: on, i }: { operator: Operator; extensions?: SearchHit["extensions"]; i: number }) {
  return <li className="cb-op" style={{ rotate: `${[-1.2, .9, -.6, 1.4][i % 4]}deg` }}>
    <p className="cb-op-name">{operator.name}</p>
    {operator.role && <p className="cb-op-role">{operator.role}</p>}
    {on && on.length > 0 && <p className="cb-op-ext">{on.map(ext => `${ext.code} ${ext.title}`).join(" · ")}</p>}
    {operator.lines.length
      ? <div className="cb-op-lines">{operator.lines.map(line => <LineButton key={line.kind} line={line} />)}</div>
      : <p className="cb-op-none">Details coming soon</p>}
  </li>;
}

function OperatorFile({ ext, id, onGeneral, style }: { ext: Extension; id: string; onGeneral: () => void; style: CSSProperties }) {
  return <li className="cb-switch-file" style={style}><div id={id} role="region" aria-label={`${ext.title} operators`}>
    <p className="cb-switch-file-head"><span>{ext.code}</span> {ext.title}</p>
    {ext.description && <p className="cb-switch-desc">{ext.description}</p>}
    {ext.operators.length
      ? <ul className="cb-ops" role="list">{ext.operators.map((op, i) => <Ticket key={op.id} operator={op} i={i} />)}</ul>
      : <p className="cb-switch-empty">Operators for {ext.title} will be announced.
          {generalExtension && ext.kind !== "help" && <> Until then, ring <button type="button" onClick={onGeneral}>{generalExtension.code} {generalExtension.title}</button>.</>}
        </p>}
  </div></li>;
}

export function Switchboard() {
  const uid = useId();
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const jacks = useRef(new Map<string, HTMLButtonElement>());
  const searching = query.trim().length > 0;
  const hits = searching ? searchOperators(query) : [];
  const openExt = extensions.find(ext => ext.id === open) ?? null;

  const ringGeneral = () => {
    const general = generalExtension;
    if (!general) return;
    setQuery("");
    setOpen(general.id);
    requestAnimationFrame(() => jacks.current.get(general.id)?.focus());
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
      : <ul className="cb-switch-board" role="list" style={{ "--rows": Math.ceil(extensions.length / 2) } as CSSProperties}>
          {/* The open file is a list item placed by CSS order: straight after its jack in the one-column layout,
              in its own right-hand column on wide screens (so the jack grid never gets holes). */}
          {extensions.map((ext, i) => {
            const isOpen = open === ext.id;
            return <li key={ext.id} className={`cb-jack-slot cb-jack-${ext.kind}`} style={{ order: i * 2, "--tilt": `${[-.8, .6, -.4, .9][i % 4]}deg` } as CSSProperties}>
              <button ref={el => { if (el) jacks.current.set(ext.id, el); else jacks.current.delete(ext.id); }} type="button" className="cb-jack"
                aria-expanded={isOpen} aria-controls={isOpen ? `${uid}-file` : undefined} onClick={() => setOpen(isOpen ? null : ext.id)}>
                <span className="cb-jack-plug" aria-hidden="true">{ext.suit}</span>
                <span className="cb-jack-copy">
                  <span className="cb-jack-code">{ext.code}{ext.subtitle !== ext.title && <> · {ext.subtitle}</>}</span>
                  <strong className="cb-jack-title">{ext.title}</strong>
                  <span className="cb-jack-count">{answered(ext.operators.length)}</span>
                </span>
                <span className="cb-jack-state" aria-hidden="true">{isOpen ? "Hang up" : "Connect"}</span>
              </button>
            </li>;
          })}
          {openExt
            ? <OperatorFile ext={openExt} id={`${uid}-file`} onGeneral={ringGeneral} style={{ order: extensions.indexOf(openExt) * 2 + 1 }} />
            : <li className="cb-switch-idle" aria-hidden="true"><span>No line connected</span>Pick an extension and the operator file drops here.</li>}
        </ul>}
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
