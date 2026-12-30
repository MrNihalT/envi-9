import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, Maximize2, Search, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PageLink } from "./link";
import { caseFiles, categories, dayLabel, findCase, known, organizerOf, statusLabel, type CaseFile, type Status } from "./eventModel";
import { siteConfig } from "./data/siteConfig";
import { COMIC_EVENTS, homeSection } from "./routes";
import { CellDoor, GrinMark, Pending, StatusTag } from "./ui";
import { eventArt, eventPoster, posterOriginal } from "./art";
import { displayPoster, displayPosterSize, posterDetailsConfirmed } from "../../data/eventMeta";
import { Backdrop, Caption, ComicPage, Panel, Sfx } from "./Panels";
import { EventPanel } from "./EventPanel";
import { flowLayout } from "./eventLayouts";
import { ComicProgress } from "./ComicNav";
import { useComicMotion, useLenisRef } from "./comicHooks";
import { telOf } from "../../data/contacts";
import "@fontsource/shantell-sans/latin-500.css";
import "@fontsource/shantell-sans/latin-600.css";
import "@fontsource/shantell-sans/latin-700.css";
import "./comic-book.css";
import { useArtTint } from "./useArtTint";

/** The "Related experiments" page at the end of each event page; hidden for now, kept for later. */
const SHOW_RELATED = false;

/** Print colour per category until (or unless) the artwork's own colour is read. */
const categoryTint: Record<CaseFile["category"], string> = { Build: "#1ddd33", Battle: "#e3102b", Create: "#ab5dee", Explore: "#f6e94a" };

type Sort = "date" | "alpha" | "category";
const statuses = (Object.keys(statusLabel) as Status[]).filter(s => caseFiles.some(f => f.status === s));

const sorters: Record<Sort, (a: CaseFile, b: CaseFile) => number> = {
  date: (a, b) => (a.day ?? 99) - (b.day ?? 99) || a.number - b.number,
  alpha: (a, b) => a.title.localeCompare(b.title),
  category: (a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title),
};

/** /comic/events: the complete database as a two-page comic: the search console, then the case-file cells. */
export function EventsDirectory() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [status, setStatus] = useState<Status | "any">("any");
  const [sort, setSort] = useState<Sort>("date");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return caseFiles
      .filter(f => category === "All" || f.category === category)
      .filter(f => status === "any" || f.status === status)
      .filter(f => !q || [f.title, f.description, f.category, f.kind, f.code].some(text => text.toLowerCase().includes(q)))
      .sort(sorters[sort]);
  }, [query, category, status, sort]);

  const filtered = query || category !== "All" || status !== "any";
  const clear = () => { setQuery(""); setCategory("All"); setStatus("any"); };

  useComicMotion(root, lenisRef);

  // Filtering: cells that were not on the page before shuffle in; the page is re-measured for the triggers below it.
  const resultsKey = results.map(f => f.id).join(",");
  const shown = useRef(new Set(results.map(f => f.id)));
  useGSAP(() => {
    const fresh = results.filter(f => !shown.current.has(f.id)).map(f => document.getElementById(`cb-file-${f.id}`)).filter(Boolean);
    shown.current = new Set(results.map(f => f.id));
    ScrollTrigger.refresh();
    if (!fresh.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(fresh, { opacity: 0, scale: .82, rotate: -5, duration: .45, stagger: .05, ease: "back.out(1.8)", clearProps: "transform,opacity" });
  }, { dependencies: [resultsKey], scope: root });

  return <div ref={root} className="cb-book cb-book-db">
    <ComicProgress chapters={["The database", "The case files"]} lenisRef={lenisRef} />

    <ComicPage number={1} title="The database" labelledBy="asy-dir-title" next="The files are stacked on the next page…" className="cb-page-db">
      <Panel span={{ c: 7, r: 4, tc: 12, mc: 6, mr: 4 }} shape="slant-r" tone="red" num="A" tilt={-.6} enter="left" className="cb-dir-title"
        overlay={<Sfx className="cb-sfx-pop cb-dir-sfx">Files!</Sfx>}>
        <p className="cb-dir-code">Classified experiment database · {siteConfig.festivalName}</p>
        <h1 id="asy-dir-title" className="cb-panel-title cb-panel-title-xl">All experiments. One facility.</h1>
        <p className="cb-narration cb-narration-light">Browse the complete database of challenges, competitions, workshops and activities scheduled inside the asylum.</p>
        <dl className="cb-db-counts cb-dir-stats">
          <div className="cb-db-total"><dt>Total files</dt><dd>{caseFiles.length}</dd></div>
          <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          <div><dt>Database</dt><dd className="cb-dir-live"><span className="asy-led" /> {caseFiles.every(f => f.preview) ? "Preview" : "Live"}</dd></div>
        </dl>
      </Panel>
      <Panel span={{ c: 5, r: 4, tc: 12, tr: 3, mc: 6, mr: 3 }} shape="wedge-t" tone="ink" tilt={.8} enter="iris" bleed className="cb-dir-art"
        overlay={<Caption tone="paper" className="cb-dir-art-cap">Somewhere inside, a filing cabinet creaks open…</Caption>}>
        <Backdrop src="/images/story/arkham-hall-cinematic.webp" pos="50% 45%" drift />
      </Panel>
      <Panel span={{ c: 12, r: 3, mc: 6, mr: 6 }} shape="rect" tone="night" num="B" enter="up" className="cb-dir-console"
        overlay={<Caption tone="green" className="cb-dir-console-cap">Search terminal · authorised staff only</Caption>}>
        <div className="asy-filters cb-filters" role="search" aria-label="Filter events">
          <div className="asy-search">
            <label htmlFor={`${id}-q`} className="asy-code">Search the files</label>
            <div className="asy-search-box">
              <Search aria-hidden="true" size={20} />
              <input id={`${id}-q`} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Title, category or code (EXP-01)" />
            </div>
          </div>
          <fieldset className="asy-chips">
            <legend className="asy-code">Category</legend>
            {["All", ...categories].map(c => <button key={c} type="button" className="asy-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}<span className="asy-chip-count">{c === "All" ? caseFiles.length : caseFiles.filter(f => f.category === c).length}</span>
            </button>)}
          </fieldset>
          <div className="asy-filter-row">
            <div className="asy-select">
              <label htmlFor={`${id}-status`} className="asy-code">Status</label>
              <select id={`${id}-status`} value={status} onChange={e => setStatus(e.target.value as Status | "any")}>
                <option value="any">Any status</option>
                {statuses.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </div>
            <div className="asy-select">
              <label htmlFor={`${id}-sort`} className="asy-code">Sort by</label>
              <select id={`${id}-sort`} value={sort} onChange={e => setSort(e.target.value as Sort)}>
                <option value="date">Event date</option>
                <option value="alpha">Alphabetical</option>
                <option value="category">Category</option>
              </select>
            </div>
            <button type="button" className="asy-btn asy-btn-ghost asy-clear" onClick={clear} disabled={!filtered}><X aria-hidden="true" size={18} /> Clear filters</button>
          </div>
        </div>
      </Panel>
    </ComicPage>

    <ComicPage number={2} title="The case files" labelledBy="asy-dir-results" turn="slide-l" next="Pick a cell. Open the file. If you dare." className="cb-page-files">
      <Panel span={{ c: 12, r: 1, mc: 6, mr: 1 }} shape="rect" tone="paper" enter="wipe-l" className="cb-dir-count">
        <h2 id="asy-dir-results" className="cb-panel-title">Case files on record</h2>
        <p className="cb-dir-count-text" role="status" aria-live="polite">{results.length} of {caseFiles.length} files shown</p>
      </Panel>
      {results.length
        ? results.map((file, i) => <EventPanel key={file.id} file={file} layout={flowLayout(i, results.length)} lead={i === 0 && !filtered} />)
        : <Panel span={{ c: 12, r: 4, mc: 6, mr: 5 }} shape="jag-r" tone="ink" enter="zoom" className="cb-dir-empty"
            overlay={<Sfx className="cb-sfx-pop cb-dir-empty-sfx">Nothing!</Sfx>}>
            <GrinMark className="asy-empty-grin" />
            <p className="cb-panel-title">No records found</p>
            <p className="cb-narration cb-narration-light">Try changing your search parameters.</p>
            <button type="button" className="asy-btn asy-btn-red" onClick={clear}>Clear filters</button>
          </Panel>}
    </ComicPage>
  </div>;
}

type EvidenceId = "art" | "case" | "poster" | "facts" | "objectives" | "rules" | "contact";
type EvidenceSection = { title: string; tone: "paper" | "purple" | "ink"; teaser: string; body: ReactNode; image?: boolean };

/** Every panel of the case page is one button (stretched over the panel) that zooms its part open in a sheet. */
function EvidenceOpen({ label, teaser, cue = "Open", onOpen }: { label: string; teaser?: string; cue?: string; onOpen: (from: HTMLElement) => void }) {
  return <button type="button" className="cb-ev-open" aria-haspopup="dialog" onClick={event => onOpen(event.currentTarget)}>
    {teaser && <span className="cb-ev-teaser">{teaser}</span>}
    <span className="cb-ev-cue" aria-hidden="true">{cue} <Maximize2 size={12} strokeWidth={3} /></span>
    <span className="asy-sr">: open {label}</span>
  </button>;
}

/** A slanted comic panel that zooms out of the tapped tile and shows one evidence section in full. */
function EvidenceSheet({ section, from, onClose }: { section: EvidenceSection; from: { x: number; y: number }; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion() === true;
  const titleId = useId();

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement;
    node.showModal();
    node.querySelector<HTMLElement>(".cb-ev-sheet-close")?.focus({ preventScroll: true });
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

  const away = { opacity: 0, scale: .22, x: from.x, y: from.y, rotate: -7 };
  return <dialog ref={dialog} className="asy-lightbox cb-ev-modal" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <m.div className="asy-lightbox-backdrop cb-ev-modal-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <m.section className={`cb-cell cb-ev-sheet cb-case-doc${section.tone === "paper" ? "" : " cb-case-dark"}${section.image ? " cb-ev-sheet-image" : ""}`}
        initial={reduced ? false : away} animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: -1 }} exit={reduced ? { opacity: 0 } : away}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 27 }}>
        <div className={`cb-frame cb-tone-${section.tone}`}>
          <div className="cb-face" data-lenis-prevent>
            <header className="cb-ev-sheet-head">
              <h2 id={titleId} className="cb-panel-title">{section.title}</h2>
              <button type="button" className="cb-ev-sheet-close" onClick={onClose} aria-label={`Close ${section.title}`}><X aria-hidden="true" size={22} strokeWidth={3} /></button>
            </header>
            <div className="cb-ev-sheet-body">{section.body}</div>
          </div>
        </div>
      </m.section>
    </m.div>
  </dialog>;
}

/** /comic/events/:slug: one case file as a short comic. Unknown slugs show a not-found page. */
export function EventCaseFile({ slug }: { slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const [sheet, setSheet] = useState<{ id: EvidenceId; from: { x: number; y: number } } | null>(null);
  const file = findCase(slug);
  useComicMotion(root, lenisRef);
  // The case page is one screen at every size. On desktop the panels show their text, shrunk (CSS zoom on
  // their contents) just enough to fit; a panel still too long at the smallest size fades out at the bottom
  // and is read in full from its zoom sheet, like every other panel.
  useLayoutEffect(() => {
    const page = root.current?.querySelector<HTMLElement>(".cb-ev-page");
    if (!page) return;
    const wide = matchMedia("(min-width:1100px)");
    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const face of page.querySelectorAll<HTMLElement>(".cb-ev:not(.cb-ev-image) .cb-face")) {
          const cell = face.closest(".cb-ev");
          face.style.removeProperty("--ev-z");
          cell?.classList.remove("cb-ev-clip");
          if (!wide.matches) continue;
          let z = 1;
          while (z > .66 && face.scrollHeight > face.clientHeight + 1) {
            z -= .03;
            face.style.setProperty("--ev-z", z.toFixed(2));
          }
          if (face.scrollHeight > face.clientHeight + 1) cell?.classList.add("cb-ev-clip");
        }
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(page);
    wide.addEventListener("change", fit);
    void document.fonts?.ready.then(fit);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); wide.removeEventListener("change", fit); };
  }, [file?.id]);
  // The page is printed in its artwork's own colour: halftone screens, a slipped colour plate, ghosted titles.
  const tint = useArtTint(file ? eventArt[file.id]?.src : undefined, file ? categoryTint[file.category] : "#1ddd33");

  if (!file) return <div ref={root} className="cb-book cb-book-case">
    <ComicPage number={1} title="File not found" labelledBy="asy-missing-title">
      <Panel span={{ c: 12, r: 4, mc: 6, mr: 5 }} shape="jag-r" tone="ink" enter="zoom" className="cb-dir-empty"
        overlay={<Sfx className="cb-sfx-pop cb-dir-empty-sfx">Missing!</Sfx>}>
        <GrinMark className="asy-empty-grin" />
        <h1 id="asy-missing-title" className="cb-panel-title cb-panel-title-xl">File not found</h1>
        <p className="cb-narration cb-narration-light">No experiment is filed under “{slug}”.</p>
        <PageLink className="asy-btn asy-btn-red" to={COMIC_EVENTS}>Back to the database</PageLink>
      </Panel>
    </ComicPage>
  </div>;

  const art = eventArt[file.id];
  // Related experiments page: hidden for now (set SHOW_RELATED to true to bring it back).
  const related = !SHOW_RELATED ? [] : caseFiles.filter(f => f.id !== file.id && f.category === file.category).concat(caseFiles.filter(f => f.id !== file.id && f.category !== file.category)).slice(0, 3);
  const rules = file.rules.filter(rule => !/^Rules will be announced by the organizers\.?$/i.test(rule.trim()));
  const facts: [string, string | null][] = [
    ["Category", file.category],
    ["Format", file.kind],
    ["Participation", file.participation ?? null],
    ["Team size", file.teamSize ?? null],
    ["Date", dayLabel(file)],
    ["Time", known(file.time)],
    ["Venue", known(file.venue)],
    ["Fee", known(file.fee)],
    ["Prize pool", known(file.prizePool)],
    ["Registration deadline", known(file.registrationDeadline)],
  ];
  const chapters = ["The case file", ...(related.length ? ["Related files"] : [])];
  const [suppliedPoster, ...guidelines] = file.hallPosters ?? [];
  const officialPoster = suppliedPoster?.visibleFraction ? undefined : suppliedPoster;
  const poster = officialPoster?.previewSrc ?? officialPoster?.src ?? eventPoster[file.id];
  const posterPreview = officialPoster ? poster : poster ? displayPoster(poster) : undefined;
  const posterSize = officialPoster ? { width: officialPoster.width, height: officialPoster.height } : displayPosterSize;
  const caseBody = <>
    <p className="cb-narration">{file.preview ? (file.registrationUrl ? "Registration is open. The organizers will announce the format, objectives and rules for this event soon." : "The organizers will announce the format, objectives, rules and registration for this event soon.") : file.description}</p>
    {file.status === "open" && file.registrationUrl
      ? <a className="asy-btn asy-btn-red asy-btn-big" href={file.registrationUrl} target="_blank" rel="noopener noreferrer">Register for {file.title}<span className="asy-sr"> (opens the registration form in a new tab)</span></a>
      : <p className="asy-closed cb-case-closed"><span className="asy-led asy-led-red" /> {file.status === "completed" ? "This event has finished." : "Registration is not open for this event yet."}</p>}
  </>;

  // Each evidence section once: shown in its panel on desktop, in a sheet from its tile on smaller screens.
  const knownFacts = facts.filter(([, value]) => value).length;
  const people = file.coordinators?.map(person => person.name.split(" ")[0]) ?? [];
  const sections: Record<EvidenceId, EvidenceSection> = {
    art: { title: `${file.title}: case art`, tone: "ink", image: true, teaser: "",
      body: art ? <img className="cb-ev-sheet-img" src={art.src} alt={`${file.title} case artwork`} decoding="async" />
        : <CellDoor number={file.number} label={file.category} tone={file.number % 2 ? "purple" : "paper"} /> },
    case: { title: file.title, tone: "paper", teaser: `${file.category} · ${file.kind}`,
      body: <><p className="cb-dir-code">Case file {file.code} · {file.category} · {file.kind}</p><StatusTag status={file.status} />{caseBody}</> },
    poster: { title: "Exhibit A · the official poster", tone: "ink", image: true, teaser: "",
      body: !poster ? null : officialPoster
        ? <a href={officialPoster.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${file.title} poster in a new tab`}>
            <img className="cb-ev-sheet-img" src={officialPoster.src} alt={officialPoster.label} decoding="async" {...posterSize} />
          </a>
        : posterDetailsConfirmed
        ? <img className="cb-ev-sheet-img" src={posterOriginal(poster)} alt={`${file.title} event poster for ${siteConfig.festivalName}`} decoding="async" />
        // Title section only until the poster's printed fee, date, contacts and QR code are confirmed.
        : <><img className="cb-ev-sheet-img" src={displayPoster(poster)} alt={`${file.title} event poster title for ${siteConfig.festivalName}`} decoding="async" {...displayPosterSize} />
            <p className="cb-ev-sheet-note">Poster cropped until its printed details are confirmed: fee, date and venue are in the facts on file.</p></> },
    facts: { title: "Facts on file", tone: "paper", teaser: `${knownFacts} details · date, venue, fee`,
      body: <dl className="asy-address">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl> },
    objectives: { title: "Objectives", tone: "purple", teaser: file.objectives?.length ? `${file.objectives.length} objective${file.objectives.length > 1 ? "s" : ""} · eligibility` : "Eligibility",
      body: <>
        {file.objectives?.length ? <ul className="asy-list">{file.objectives.map(o => <li key={o}>{o}</li>)}</ul> : <p><Pending>To be published</Pending></p>}
        <h2 className="cb-panel-title">Eligibility</h2>
        <p>{file.eligibility ?? <Pending>To be published</Pending>}</p>
      </> },
    rules: { title: "Rules and regulations", tone: "ink", teaser: rules.length ? `${rules.length} rule${rules.length > 1 ? "s" : ""}` : "To be published",
      body: <>
        {rules.length ? <ol className="asy-list">{rules.map(r => <li key={r}>{r}</li>)}</ol> : <p><Pending>Rules will be published with the programme</Pending></p>}
        {guidelines.map(guideline => <a key={guideline.src} className="asy-inline-link" href={guideline.src} target="_blank" rel="noopener noreferrer">
          View official guidelines<span className="asy-sr"> (opens in a new tab)</span>
        </a>)}
      </> },
    contact: { title: "Organizer and contact", tone: "paper", teaser: people.length ? `Call ${people.join(" or ")}` : "Festival help desk",
      body: <>
        <dl className="asy-address">
          <div><dt>Organizer</dt><dd>{organizerOf(file, siteConfig.departmentName, siteConfig.collegeName)}</dd></div>
          <div><dt>Contact</dt><dd>{file.coordinators?.length
            ? <ul className="asy-coordinators">{file.coordinators.map(person => <li key={person.name}>{person.name}: <a href={`tel:${telOf(person.phone)}`}>{person.phone}</a>{person.whatsapp && <> · <a href={person.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp<span className="asy-sr"> {person.name} (opens WhatsApp with a message ready to send)</span></a></>}</li>)}</ul>
            : file.contact?.trim() || <>No event coordinator is listed yet. Ask the <PageLink to={homeSection("asy-support")}>festival help desk (EXT-00 General support)</PageLink>.</>}</dd></div>
        </dl>
        <PageLink className="asy-inline-link" to={homeSection("asy-contact")}>General contact center</PageLink>
      </> },
  };
  const openSheet = (id: EvidenceId) => (from: HTMLElement) => {
    const r = (from.closest(".cb-cell") ?? from).getBoundingClientRect();
    setSheet({ id, from: { x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2 } });
  };
  const tile = (id: EvidenceId, headingId?: string) => <>
    <h2 id={headingId} className="cb-panel-title">{sections[id].title}</h2>
    <EvidenceOpen label={sections[id].title} teaser={sections[id].teaser} onOpen={openSheet(id)} />
    <div className="cb-ev-body">{sections[id].body}</div>
  </>;

  return <div ref={root} className="cb-book cb-book-case cb-case-printed" style={{ "--tint": tint } as CSSProperties}>
    <ComicProgress chapters={chapters} lenisRef={lenisRef} />

    <ComicPage as="article" number={1} title={`Case file ${file.code}`} labelledBy="asy-case-title" className={`cb-page-evidence cb-ev-page cb-case-onepage${poster ? "" : " cb-ev-noposter"}`}>
      <p className="cb-case-crumb"><PageLink className="asy-back" to={COMIC_EVENTS}><ArrowLeft aria-hidden="true" size={16} /> All classified files</PageLink></p>
      <Panel span={{ c: 3, r: 1, mc: 3, mr: 1 }} shape="kite" tone={file.number % 2 ? "deep" : "night"} tilt={-.8} num={file.code} bleed enter="iris" className="cb-case-poster cb-ev cb-ev-image cb-ev-art"
        overlay={<>
          <span className="asy-stamp cb-case-stamp" aria-hidden="true">{file.preview ? "Preview record" : "Approved"}</span>
          <Sfx className="cb-sfx-pop cb-case-sfx">Classified!</Sfx>
        </>}>
        {art ? <Backdrop src={art.src} pos={art.pos} drift eager /> : <CellDoor number={file.number} label={file.category} tone={file.number % 2 ? "purple" : "paper"} />}
        <EvidenceOpen label={sections.art.title} cue="Zoom" onOpen={openSheet("art")} />
      </Panel>
      <Panel span={{ c: 5, r: 1, mc: 3, mr: 1 }} shape="slant-l" tone="paper" tilt={.6} num="A" enter="right" className="cb-case-main cb-ev cb-ev-case"
        overlay={<Caption tone="ink" className="cb-case-cap">Subject: {file.category} · {file.kind}</Caption>}>
        <p className="cb-dir-code">Case file {file.code} · {file.category}</p>
        <h1 id="asy-case-title" className="cb-panel-title cb-panel-title-xl">{file.title}</h1>
        <StatusTag status={file.status} />
        <EvidenceOpen label={`the ${file.title} case file`} teaser={sections.case.teaser} onOpen={openSheet("case")} />
        <div className="cb-ev-body">{caseBody}</div>
        {file.status === "open" && file.registrationUrl && <a className="cb-ev-cta" href={file.registrationUrl} target="_blank" rel="noopener noreferrer">Register<span className="asy-sr"> for {file.title} (opens the registration form in a new tab)</span></a>}
      </Panel>
      {poster && <Panel as="figure" span={{ c: 4, r: 1, mc: 3, mr: 1 }} shape="torn" tone="ink" tilt={-1.2} bleed enter="drop" className="cb-case-poster-panel cb-ev cb-ev-image cb-ev-poster"
        overlay={<>
          <span className="cb-tape cb-poster-tape cb-poster-tape-l" aria-hidden="true" />
          <span className="cb-tape cb-poster-tape cb-poster-tape-r" aria-hidden="true" />
        </>}>
        <div className="cb-poster-window">
          <img src={posterPreview} alt={`${file.title} event poster for ${siteConfig.festivalName}`} loading="lazy" decoding="async" {...posterSize} />
        </div>
        <EvidenceOpen label={sections.poster.title} cue="Zoom" onOpen={openSheet("poster")} />
      </Panel>}
      <Panel as="section" labelledBy="asy-case-facts" span={{ c: 4, r: 1, mc: 3, mr: 1 }} shape="wedge-t" tone="paper" num="1" tilt={-.5} enter="left" className="cb-case-doc cb-case-facts cb-ev cb-ev-facts">
        {tile("facts", "asy-case-facts")}
      </Panel>
      <Panel as="section" labelledBy="asy-case-objectives" span={{ c: 3, r: 1, mc: 3, mr: 1 }} shape="lean" tone="purple" num="2" tilt={.7} enter="drop" className="cb-case-doc cb-case-dark cb-ev cb-ev-obj">
        {tile("objectives", "asy-case-objectives")}
      </Panel>
      <Panel as="section" labelledBy="asy-case-rules" span={{ c: 5, r: 1, mc: 3, mr: 1 }} shape="jag-l" tone="ink" num="3" tilt={-.4} enter="zoom" className="cb-case-doc cb-case-dark cb-ev cb-ev-rules"
        overlay={<Sfx className="cb-sfx-pop cb-case-rules-sfx">No cheating!</Sfx>}>
        {tile("rules", "asy-case-rules")}
      </Panel>
      <Panel as="section" labelledBy="asy-case-contact" span={{ c: 3, r: 1, mc: 6, mr: 1 }} shape="slant-r" tone="paper" num="4" tilt={.5} enter="right" className="cb-case-doc cb-ev cb-ev-contact">
        {tile("contact", "asy-case-contact")}
      </Panel>
    </ComicPage>

    <AnimatePresence>{sheet && <EvidenceSheet key={sheet.id} section={sections[sheet.id]} from={sheet.from} onClose={() => setSheet(null)} />}</AnimatePresence>

    {related.length > 0 && <ComicPage number={2} title="Related experiments" labelledBy="asy-related-title" turn="ink" className="cb-page-related">
      <Panel span={{ c: 12, r: 1, mc: 6, mr: 1 }} shape="jag-r" tone="purple" enter="wipe-r" className="cb-dir-count">
        <h2 id="asy-related-title" className="cb-panel-title">Related experiments</h2>
      </Panel>
      {related.map((r, i) => <EventPanel key={r.id} file={r} layout={flowLayout(i, related.length)} />)}
    </ComicPage>}
  </div>;
}
