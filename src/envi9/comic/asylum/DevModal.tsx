import { useId, useLayoutEffect, useRef } from "react";
import { m, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Github, Globe, Instagram, Link as LinkIcon, Linkedin, Mail, MessageCircle, Phone, Twitter, X } from "lucide-react";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "@fontsource/space-mono/latin-700.css";
import "@fontsource/shantell-sans/latin-500.css";
import "@fontsource/shantell-sans/latin-700.css";
import type { CrewMember } from "./data/switchboard";
import { githubLogin, useGithubStats } from "./githubStats";
import "./dev-modal.css";

/**
 * A developer's file, opened from the footer cards: one comic page that fits the screen without scrolling.
 * Desktop: portrait, contacts and links | the bio on its own ruled case-notes paper | GitHub file and skills.
 * Phones: a compact header, a row of contact and link buttons, the bio, then a slim GitHub strip and skills.
 * The bio is the only flexible part: its lettering shrinks (down to a readable floor) until it fits its paper.
 */

const PATTERNS = ["hazard", "harlequin", "zigzag"];
const lineIcons = { call: Phone, chat: MessageCircle, mail: Mail } as const;
const linkIcons: Record<string, typeof Github> = { GitHub: Github, LinkedIn: Linkedin, Portfolio: Globe, Instagram, X: Twitter };
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));

function GithubFile({ login, href }: { login: string; href: string }) {
  const state = useGithubStats(login);
  return <section className="dv-gh" aria-label={`GitHub activity of ${login}`} aria-busy={state.status === "loading"}>
    <p className="dv-label"><span>GitHub file</span><a href={href} target="_blank" rel="noopener noreferrer">@{login}<span className="asy-sr"> on GitHub (opens in a new tab)</span></a></p>
    {state.status === "loading" && <p className="dv-gh-note">Pulling the file from GitHub…</p>}
    {state.status === "error" && <p className="dv-gh-note">GitHub isn't answering right now.</p>}
    {state.status === "ready" && <>
      <dl className="dv-gh-stats">
        <div><dt>Repos</dt><dd>{fmt(state.stats.repos)}</dd></div>
        <div><dt>Stars</dt><dd>{fmt(state.stats.stars)}</dd></div>
        <div><dt>Followers</dt><dd>{fmt(state.stats.followers)}</dd></div>
        {state.stats.contributions !== null && <div><dt>Contribs · 1 yr</dt><dd>{fmt(state.stats.contributions)}</dd></div>}
      </dl>
      {state.stats.weeks.length > 0 && <div className="dv-gh-cal" role="img" aria-label={`Contribution activity over the last ${state.stats.weeks.length} weeks`}>
        {state.stats.weeks.map((week, w) => <span key={w}>{week.map((level, d) => <i key={d} data-l={level} />)}</span>)}
      </div>}
      {state.stats.languages.length > 0 && <div className="dv-gh-langs">
        <p className="dv-gh-bar" aria-hidden="true">{state.stats.languages.map(lang => <span key={lang.name} style={{ flexGrow: lang.share }} />)}</p>
        <ul aria-label="Most used languages">{state.stats.languages.map(lang =>
          <li key={lang.name}><i aria-hidden="true" />{lang.name} <small>{Math.round(lang.share * 100)}%</small></li>)}</ul>
      </div>}
      <p className="dv-gh-since">On GitHub since {state.stats.since}</p>
    </>}
  </section>;
}

export function DevModal({ member, index, onClose }: { member: CrewMember; index: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const bio = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion() === true;
  const titleId = useId();
  const operator = member.ext.operators[0];
  const { skills, links } = member.profile;
  const github = links.find(link => githubLogin(link.href));
  const paragraphs = member.profile.bio ? member.profile.bio.split(/\n{2,}/) : [member.ext.description ?? ""];

  // Native modal: focus starts on the close button and returns to the card; Escape closes (onCancel).
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement;
    node.showModal();
    node.querySelector<HTMLElement>(".dv-close")?.focus({ preventScroll: true });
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

  // Fit the bio to its paper: shrink the lettering in small steps until nothing overflows (floor .72).
  useLayoutEffect(() => {
    const box = bio.current;
    if (!box) return;
    const fit = () => {
      let scale = 1;
      box.style.setProperty("--fit", "1");
      while (box.scrollHeight > box.clientHeight + 1 && scale > .72) {
        scale = Math.round((scale - .03) * 100) / 100;
        box.style.setProperty("--fit", String(scale));
      }
      box.classList.toggle("is-overflowing", box.scrollHeight > box.clientHeight + 1);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, [member]);

  return <dialog ref={dialog} className="asy-lightbox dv-modal" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <m.div className="dv-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <m.article className="dv-sheet" initial={reduced ? false : { opacity: 0, scale: .94, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .96 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}>
        <header className={`dv-head cb-pat cb-pat-${PATTERNS[index % PATTERNS.length]}`}>
          <div className="dv-plate">
            <p className="dv-kicker">Crew file · {member.ext.subtitle}</p>
            <h2 id={titleId} className="dv-name">{member.ext.title}</h2>
          </div>
          <button type="button" className="dv-close" onClick={onClose} aria-label="Close developer file"><X aria-hidden="true" size={22} strokeWidth={3} /></button>
        </header>

        <div className="dv-body">
          <aside className="dv-id">
            {member.photo && <img className="dv-photo" src={member.photo} alt={`Portrait of ${member.ext.title}`} width="400" height="400" />}
            <ul className="dv-reach" aria-label="Contact">
              {operator?.lines.map(line => {
                const Icon = lineIcons[line.kind];
                return <li key={line.kind}><a className={`dv-btn dv-btn-${line.kind}`} href={line.href} aria-label={line.label}
                  {...(line.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <Icon aria-hidden="true" size={16} strokeWidth={2.6} /><span>{line.kind === "mail" ? "Email" : line.text}</span></a></li>;
              })}
              {links.map(link => {
                const Icon = linkIcons[link.label] ?? LinkIcon;
                return <li key={link.href}><a className="dv-btn dv-btn-link" href={link.href} target="_blank" rel="noopener noreferrer">
                  <Icon aria-hidden="true" size={16} strokeWidth={2.6} /><span>{link.label}</span><span className="asy-sr"> (opens in a new tab)</span></a></li>;
              })}
            </ul>
          </aside>

          <section className="dv-notes" aria-label="About">
            <p className="dv-label dv-notes-label"><span>Case notes</span></p>
            <div ref={bio} className="dv-bio">{paragraphs.map((para, i) => <p key={i}>{para}</p>)}</div>
          </section>

          <div className="dv-side">
            {github && <GithubFile login={githubLogin(github.href)} href={github.href} />}
            {skills.length > 0 && <ul className="dv-skills" aria-label="Skills">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>}
          </div>
        </div>
      </m.article>
    </m.div>
  </dialog>;
}
