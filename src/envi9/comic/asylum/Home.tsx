import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Mail, MapPin, Navigation, Pause, Phone, Play, Scissors, Send } from "lucide-react";
import { PageLink } from "./link";
import { AsylumGate } from "./AsylumGate";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { caseFiles, categories, categoryLine } from "./eventModel";
import { archivePhotos, archivePlaceholders, personnel, personnelGroupPlaceholders, showPlaceholders, sponsorTierPlaceholders, sponsors, type Person } from "./data/people";
import { contactBlocks, directionsUrl, mapEmbedUrl, siteConfig, type ContactBlock } from "./data/siteConfig";
import { COMIC_EVENTS } from "./routes";
import { emailParts } from "../../data/contacts";
import { useInfiniteStrip } from "./useInfiniteStrip";
import { Bubble, BurstLink, GrinMark, JesterCard, Pending } from "./ui";
import { Backdrop, Boom, Caption, ComicPage, InkArrow, Panel, Sfx, type Shape, type Span, type Tone } from "./Panels";
import { statArt } from "./art";
import { PageEvidence } from "./Evidence";
import { chapters, choreograph } from "./choreography";
import { ComicProgress } from "./ComicNav";
import { useComicMotion, useLenisRef } from "./comicHooks";
import { EventPanel } from "./EventPanel";
import { homeEventLayout } from "./eventLayouts";
import "./comic-book.css";

gsap.registerPlugin(ScrollTrigger);

const issue = siteConfig.edition.padStart(2, "0");

/** /comic home: one continuous graphic novel of eight pages, navigated like a comic (choreography.ts). */
export function AsylumHome() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();

  useComicMotion(root, lenisRef, choreograph);

  return <div ref={root} className="cb-book">
    <ComicProgress chapters={chapters} lenisRef={lenisRef} />
    <PageOneGates />
    <PageTwoTransmission />
    <PageThreeArchive />
    <PageEvidence />
    <PageFourCellBlock />
    <PageFiveCast />
    <PageSixContact />
    <PageSevenFinal />
  </div>;
}

/* ───────── Page 1: the gates (hero, intro, countdown) ───────── */

function useCountdown(target: string | null) {
  const end = target ? Date.parse(target) : NaN;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (Number.isNaN(end)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [end]);
  if (Number.isNaN(end)) return { state: "unset" as const, parts: null };
  const left = Math.max(0, end - now);
  if (left === 0) return { state: "done" as const, parts: null };
  const s = Math.floor(left / 1000);
  return { state: "running" as const, parts: { Days: Math.floor(s / 86400), Hours: Math.floor(s / 3600) % 24, Minutes: Math.floor(s / 60) % 60, Seconds: s % 60 } };
}

function PageOneGates() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const countdown = useCountdown(siteConfig.eventStart);
  const units = countdown.parts ?? { Days: null, Hours: null, Minutes: null, Seconds: null };

  const { contextSafe } = useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".cb-title-word", { yPercent: 115, opacity: 0, duration: .7, stagger: .1 })
        .from(".cb-hero-bubble", { scale: .6, opacity: 0, duration: .45, ease: "back.out(2)", clearProps: "transform,opacity" }, "-=.3");
    });
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
      gsap.utils.toArray<SVGGElement>("[data-depth]", root.current).forEach(layer => {
        gsap.to(layer, { yPercent: Number(layer.dataset.depth) * 24, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  const enter = contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const go = () => {
      const target = document.getElementById("asy-intro");
      target?.focus({ preventScroll: true });
      const offset = -(document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0);
      if (lenis && target) lenis.scrollTo(target, { offset, immediate: reduced });
      else target?.scrollIntoView();
    };
    if (reduced) return go();
    // The gate swings open, the page turns, and the gate quietly closes behind the visitor.
    gsap.timeline()
      .to(".asy-gate-leaf", { scaleX: .12, duration: .7, ease: "power2.inOut", overwrite: true })
      .call(go)
      .to(".asy-gate-leaf", { scaleX: 1, duration: .6, ease: "power2.out" }, "+=1.6");
  });

  return <section ref={root} id="asy-top" className="cb-page cb-page-cover" aria-labelledby="asy-hero-title" tabIndex={-1}>
    <p className="cb-page-head" aria-hidden="true"><span>{siteConfig.festivalName} · Issue #{issue}</span><span>The gates</span><span>Page 01</span></p>
    <div className="cb-grid">
      <Panel span={{ c: 8, r: 7, cs: 1, rs: 1, tc: 12, tr: 6, mc: 6, mr: 6 }} shape="slant-r" tone="night" bleed className="cb-gate-panel"
        overlay={<>
          <div className="cb-cover-box" aria-hidden="true"><JesterCard size={30} /><span>Issue<br /><b>#{issue}</b></span></div>
          <Sfx className="cb-sfx-pop cb-sfx-ha">HA!</Sfx>
          <span className="cb-tape" aria-hidden="true">Security level: restricted</span>
        </>}>
        <Backdrop src="/arkham-gate-cinematic.webp" pos="50% 62%" eager className="cb-bg-gate" />
        <AsylumGate />
        <div className="cb-fog" aria-hidden="true" />
        <h1 id="asy-hero-title" className="cb-cover-title" aria-label="Welcome to the asylum">
          {["Welcome", "to the", "asylum!"].map(word => <span key={word} className="cb-title-line"><span className="cb-title-word" aria-hidden="true">{word}</span></span>)}
        </h1>
      </Panel>

      <Panel span={{ c: 4, r: 3, cs: 9, rs: 1, tc: 6, tr: 3, mc: 6, mr: 3 }} shape="wedge-b" tone="paper" num={2} tilt={.8} className="cb-intro-panel"
        overlay={<Bubble tail="left" className="cb-hero-bubble">Every genius has a little madness. Every visitor has a story. Your admission starts here.</Bubble>}>
        <Caption tone="ink">{siteConfig.campus}, {siteConfig.district}. Midnight.</Caption>
        <p className="cb-narration">The {siteConfig.departmentName} of {siteConfig.collegeName} has left the gates unlocked for <strong>{siteConfig.festivalName}</strong>.</p>
      </Panel>

      <Panel span={{ c: 4, r: 4, cs: 9, rs: 4, tc: 6, tr: 3, mc: 6, mr: 4 }} shape="wedge-t" tone="purple" num={3} tilt={-.6} className="cb-bomb-panel"
        overlay={<Sfx className="cb-sfx-pop cb-sfx-tick">tick… tick…</Sfx>}>
        <Backdrop src="/seriousGraffiti.webp" pos="50% 22%" className="cb-bg-faint" />
        <Caption tone="green">{countdown.state === "running" ? "Doors open in" : countdown.state === "done" ? "Status" : "Countdown"}</Caption>
        <div className="cb-bomb">
          <Boom className="cb-bomb-boom" fill="#29143b" />
          {countdown.state === "done"
            ? <p className="cb-bomb-done">The gates have opened.</p>
            : <ul className="cb-counter" aria-label={countdown.state === "running" ? "Time until the festival" : "Countdown starts when the date is announced"}>
                {Object.entries(units).map(([label, value]) => <li key={label}>
                  <span className="cb-counter-digits" aria-hidden={value === null}>{value === null ? "--" : String(value).padStart(2, "0")}</span>
                  <span className="cb-counter-label">{label}</span>
                </li>)}
              </ul>}
        </div>
        {countdown.state === "unset" && <p className="cb-note">Date awaiting clearance. The fuse is lit when the organizers announce it.</p>}
      </Panel>

      <Panel span={{ c: 12, r: 2, cs: 1, rs: 8, tc: 12, mc: 6, mr: 3 }} shape="lean" tone="paper" className="cb-ticket-panel">
        <dl className="cb-ticket">
          <div><dt>Date</dt><dd>{siteConfig.eventDates ?? <Pending>[EVENT DATE]</Pending>}</dd></div>
          <div><dt>Time</dt><dd>{siteConfig.eventTime ?? <Pending>[EVENT TIME]</Pending>}</dd></div>
          <div><dt>Venue</dt><dd>{siteConfig.campus}, {siteConfig.district}</dd></div>
          <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          <div><dt>Host</dt><dd>{siteConfig.collegeName}</dd></div>
        </dl>
        <div className="cb-actions">
          <BurstLink href="#asy-intro" onClick={enter}>Enter the asylum</BurstLink>
          <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>
        </div>
      </Panel>
    </div>
    <p className="cb-next" aria-hidden="true">Meanwhile, in the security room…</p>
    <span className="cb-folio" aria-hidden="true">1</span>
  </section>;
}

/* ───────── Page 2: the transmission and the facility (intro dialogue, about, stats) ───────── */

function PageTwoTransmission() {
  const root = useRef<HTMLDivElement>(null);
  const lines = siteConfig.introDialogue;
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".asy-tx-char", { opacity: 0, duration: .01, stagger: .028, ease: "none", scrollTrigger: { trigger: ".cb-monitor", start: "top 75%", once: true } });
    });
    return () => media.revert();
  }, { scope: root });

  const stats: { value: string; label: string; span: Span; shape: Shape; tone: Tone; fill: string }[] = [
    { value: String(caseFiles.length), label: "Events on file", span: { c: 4, r: 3, tc: 6, mc: 6, mr: 3 }, shape: "jag-r", tone: "deep", fill: "#1ddd33" },
    { value: String(siteConfig.festivalDays), label: "Festival days", span: { c: 2, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "rect", tone: "ink", fill: "#be80ff" },
    { value: String(categories.length), label: "Event categories", span: { c: 3, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "kite", tone: "purple", fill: "#f5f5f5" },
    { value: siteConfig.edition, label: "Edition", span: { c: 3, r: 3, tc: 6, mc: 6, mr: 3 }, shape: "slant-l", tone: "red", fill: "#f5f5f5" },
  ];

  return <div ref={root}>
    <ComicPage id="asy-intro" number={2} title="The transmission" labelledBy="asy-intro-title" next="Somewhere below, the archive door creaks open…" tabIndex={-1}>
      <Panel span={{ c: 5, r: 6, tc: 12, tr: 5, mc: 6, mr: 5 }} shape="jag-r" tone="ink" num={4} tilt={-.5} className="cb-monitor"
        overlay={<Caption tone="red" className="cb-caption-top">REC · Channel 09 · Classified</Caption>}>
        <Backdrop src="/joker-cinema.webp" pos="58% 35%" className="cb-bg-monitor" />
        <h2 id="asy-intro-title" className="cb-panel-title">The last security transmission</h2>
        <div className="cb-crt">
          <p className="asy-sr">{lines.join(" ")}</p>
          <div aria-hidden="true">
            {lines.map((line, i) => <p key={i} className="cb-crt-line">{[...line].map((char, j) => <span key={j} className="asy-tx-char">{char}</span>)}</p>)}
            <span className="cb-cursor" />
          </div>
        </div>
      </Panel>

      <Panel span={{ c: 7, r: 6, tc: 12, tr: 6, mc: 6, mr: 7 }} shape="slant-l" tone="night" bleed num={5} className="cb-corridor-panel"
        overlay={<div className="cb-clipping">
          <p className="cb-clipping-head">Facility record <span className="asy-stamp">Classified</span></p>
          <dl>
            <div><dt>College</dt><dd>{siteConfig.collegeName}</dd></div>
            <div><dt>Department</dt><dd>{siteConfig.departmentName}</dd></div>
            <div><dt>Festival</dt><dd>{siteConfig.festivalName}</dd></div>
          </dl>
        </div>}>
        <Backdrop src="/arkham-hall-cinematic.webp" pos="50% 55%" alt="A long gothic asylum hall at night, lanterns reflected on a wet stone floor" className="cb-bg-hall" />
        <div className="cb-corridor-copy">
          <h2 className="cb-over-title">Not every experiment is an accident.</h2>
          <Caption className="cb-corridor-cap">{siteConfig.festivalName} is the technology festival of the {siteConfig.departmentName} at {siteConfig.collegeName}, {siteConfig.campus}, {siteConfig.city}.</Caption>
          <Caption tone="green" className="cb-corridor-cap cb-corridor-cap-b">For two days the department turns into a facility of challenges: building, arguing, designing and exploring.</Caption>
          <p className="cb-handnote">Vision, mission &amp; participation figures: coming once the organizers publish them.</p>
        </div>
      </Panel>

      {stats.map((stat, i) => <Panel key={stat.label} span={stat.span} shape={stat.shape} tone={stat.tone} num={6 + i} tilt={i % 2 ? .7 : -.7} className="cb-stat"
        overlay={i === 1 ? <div className="cb-thought" aria-hidden="true">Pick a cell. Any cell. Just don’t say you weren’t warned.</div> : undefined}>
        <Backdrop src={statArt[i]} className="cb-bg-stat" />
        <div className="cb-stat-boom"><Boom fill={stat.fill} /><strong>{stat.value}</strong></div>
        <p className="cb-stat-label">{stat.label}</p>
      </Panel>)}
    </ComicPage>
  </div>;
}

/* ───────── Page 3: the archive (photo panels + lightbox) ───────── */

const archiveLayout: { span: Span; shape: Shape; tilt: number }[] = [
  { span: { c: 7, r: 5, cs: 1, rs: 1, tc: 12, tr: 4, mc: 6, mr: 4 }, shape: "slant-r", tilt: -.4 },
  { span: { c: 5, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "wedge-t", tilt: .8 },
  { span: { c: 4, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "rect", tilt: -.9 },
  { span: { c: 3, r: 3, tc: 4, mc: 6, mr: 2 }, shape: "lean", tilt: .6 },
  { span: { c: 5, r: 3, tc: 8, mc: 2, mr: 2 }, shape: "slant-l", tilt: -.5 },
  { span: { c: 3, r: 3, tc: 4, mc: 4, mr: 2 }, shape: "kite", tilt: 1 },
  { span: { c: 4, r: 3, tc: 4, mc: 3, mr: 2 }, shape: "wedge-b", tilt: -.7 },
  { span: { c: 5, r: 3, tc: 4, mc: 3, mr: 2 }, shape: "jag-l", tilt: .5 },
  { span: { c: 12, r: 2, tc: 12, mc: 6, mr: 2 }, shape: "lean", tilt: 0 },
];

function PageThreeArchive() {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = archivePhotos.length
    ? archivePhotos
    : archivePlaceholders.map(category => ({ alt: `Placeholder for a ${category.toLowerCase()} photograph from a previous edition`, caption: `${category} · photograph pending`, year: "Previous edition", category, placeholder: true }));

  return <ComicPage id="asy-archive" number={3} title="The archives" labelledBy="asy-archive-title" next="Someone has been pinning things to the wall…" tabIndex={-1}>
    <Panel span={{ c: 5, r: 2, cs: 8, rs: 1, tc: 12, mc: 6, mr: 3 }} shape="wedge-b" tone="red" num="A" tilt={1} className="cb-archive-title"
      overlay={<>
        <figure className="cb-polaroid" aria-hidden="true"><img src="/asylum-archive-duo.webp" alt="" loading="lazy" decoding="async" /><figcaption>Exhibit A</figcaption></figure>
        {!archivePhotos.length && <p className="cb-sticky" aria-hidden="true">Photos not supplied yet: these frames show the layout only.</p>}
      </>}>
      <h2 id="asy-archive-title" className="cb-panel-title cb-panel-title-xl">The archives never lie</h2>
      <p className="cb-swipe" aria-hidden="true">Swipe the reel →</p>
      <p className="cb-narration cb-narration-light">Recovered memories. Unforgettable battles. A record of everything that happened before you arrived.</p>
      {!archivePhotos.length && <p className="asy-sr">Photographs from previous editions have not been supplied yet. These frames show the layout only.</p>}
    </Panel>
    {items.map((item, i) => {
      const layout = archiveLayout[i % archiveLayout.length];
      return <Panel key={`${item.category}-${i}`} span={layout.span} shape={layout.shape} tilt={layout.tilt} tone="ink" bleed interactive num={i + 1} className={`cb-photo${i === 0 ? " cb-photo-feature" : ""}`}
        overlay={<Caption tone={i % 3 === 1 ? "green" : "paper"} className="cb-photo-cap">{item.caption}</Caption>}>
        <button type="button" className="cb-photo-btn" onClick={() => setOpen(i)}>
          {item.src && !item.placeholder
            ? <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            : <span className="cb-photo-pending" aria-hidden="true"><GrinMark /><span>Photo pending</span></span>}
          <span className="asy-sr">Open in viewer: {item.caption}, {item.year}</span>
          <span className="cb-photo-year" aria-hidden="true">{item.year}</span>
        </button>
      </Panel>;
    })}
    <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
  </ComicPage>;
}

/* ───────── Page 4: the cell block (featured events + database preview) ───────── */

function PageFourCellBlock() {
  return <ComicPage id="asy-events" number={5} title="The cell block" labelledBy="asy-cells-title" next="Who’s paying for all this chaos?">
    <Panel span={{ c: 5, r: 2, cs: 8, rs: 1, tc: 12, mc: 6, mr: 3 }} shape="jag-r" tone="purple" num="B" tilt={-1} className="cb-cells-title"
      overlay={<span className="cb-stamp cb-stamp-pending cb-preview-stamp" aria-hidden="true">Registration open</span>}>
      <h2 id="asy-cells-title" className="cb-panel-title cb-panel-title-xl">Choose your experiment.</h2>
      <p className="cb-narration cb-narration-light">Every cell contains a different challenge. Choose carefully. Not every experiment is meant for everyone.</p>
      <p className="asy-sr">Registration is open. Open an event file for its fee, rules and registration form.</p>
    </Panel>
    {caseFiles.slice(0, 6).map((file, i) => <EventPanel key={file.id} file={file} layout={homeEventLayout[i]} lead={i === 0} />)}
    <Panel span={{ c: 6, r: 4, tc: 12, mc: 6, mr: 6 }} shape="slant-l" tone="ink" num="C" className="cb-db"
      overlay={<BurstLink to={COMIC_EVENTS} className="cb-db-burst">Open all classified files</BurstLink>}>
      <Backdrop src="/floor-mask-clown.webp" pos="50% 40%" className="cb-bg-db" />
      <h2 className="cb-panel-title">The complete experiment database</h2>
      <p className="cb-narration cb-narration-light">Every challenge. Every competition. Every restricted file. The complete list is waiting inside.</p>
      <dl className="cb-db-counts">
        <div className="cb-db-total"><dt>Total files</dt><dd>{caseFiles.length}</dd></div>
        {categories.map(category => <div key={category}><dt>{category}<small>{categoryLine[category]}</small></dt><dd>{caseFiles.filter(f => f.category === category).length}</dd></div>)}
      </dl>
    </Panel>
  </ComicPage>;
}

/* ───────── Page 5: the cast (sponsors wall + personnel) ───────── */

function PageFiveCast() {
  const sponsorList = sponsors.length ? sponsors : showPlaceholders ? sponsorTierPlaceholders.map((tier, i) => ({ name: `Sponsor ${i + 1}`, tier, logo: "", url: undefined as string | undefined })) : [];
  const people: Person[] = personnel.length ? personnel : showPlaceholders ? personnelGroupPlaceholders.map(group => ({ name: "Name pending", role: group, group, photo: "" })) : [];
  const plaque = (s: { name: string; tier?: string; logo: string; url?: string }) => <>
    {s.tier && <span className="cb-plaque-tier">{s.tier}</span>}
    {s.logo
      ? <span className="cb-plaque-label"><img src={s.logo} alt={s.name} loading="lazy" decoding="async" /></span>
      : <span className="cb-plaque-empty">Logo pending</span>}
    {/* Hover/focus card naming the destination; the link text already says it opens the sponsor site. */}
    {s.url && <span className="cb-plaque-visit" aria-hidden="true"><span>This will redirect to the sponsor site:</span><b>{s.url}</b></span>}
  </>;
  // A plaque is enlarged only for a confirmed lead tier; untiered sponsors share one equal wall.
  const hasLead = sponsorList.some(s => s.tier);

  return <ComicPage number={6} title="The cast" labelledBy="asy-sponsors-title" next="Lost already? There’s a number to call…">
    <Panel id="asy-sponsors" span={{ c: 8, r: 6, cs: 1, rs: 1, tc: 12, tr: 5, mc: 6, mr: 7 }} shape="wedge-t" tone="deep" num={1} className="cb-wall"
      overlay={<Sfx className="cb-sfx-pop cb-sfx-clink">Clink!</Sfx>}>
      <Backdrop src="/harley-wall-mural.webp" pos="50% 25%" className="cb-bg-wall" />
      <h2 id="asy-sponsors-title" className="cb-over-title cb-wall-title">The people funding the madness</h2>
      <Caption className="cb-wall-cap">Behind every experiment stands an organization willing to support the chaos.</Caption>
      <ul className={hasLead ? "cb-plaques" : "cb-plaques cb-plaques-even"}>
        {sponsorList.length
          ? sponsorList.map((s, i) => <li key={`${s.name}-${i}`} className={i === 0 && hasLead ? "cb-plaque-lead" : undefined}>
              {s.url
                ? <a className="cb-plaque" href={s.url} target="_blank" rel="noopener noreferrer">{plaque(s)}<span className="asy-sr"> (opens {s.name} website)</span></a>
                : <div className="cb-plaque">{plaque(s)}</div>}
            </li>)
          : [1, 2, 3].map(n => <li key={n} className={n === 1 ? "cb-plaque-lead" : undefined}><div className="cb-plaque cb-plaque-vacant"><span className="cb-plaque-tier">Plaque {n}</span><span className="cb-plaque-empty">Vacant</span></div></li>)}
      </ul>
      {!sponsors.length && <p className="cb-note cb-wall-note">{showPlaceholders ? "Dev placeholder plaques: no sponsors have been confirmed. These show only on the development server." : "Partner announcements are coming. No sponsors are listed until they are confirmed."}</p>}
    </Panel>

    <Panel span={{ c: 4, r: 3, cs: 9, rs: 1, tc: 6, mc: 6, mr: 3 }} shape="kite" tone="paper" num={2} tilt={1.2} interactive className="cb-ad"
      overlay={<Sfx className="cb-sfx-ad">Wanted!</Sfx>}>
      <div className="cb-ad-mug" aria-hidden="true"><img src="/joker-dc.jpg" alt="" loading="lazy" decoding="async" /></div>
      <div className="cb-ad-copy">
      <p className="cb-ad-kicker">Vacancy notice</p>
      <p className="cb-ad-title">Become an authorized partner</p>
      <a className="cb-stretch cb-ad-link" href="#asy-contact">Ask the facility about supporting {siteConfig.festivalName}</a>
      </div>
    </Panel>

    <Panel id="asy-personnel" span={{ c: 4, r: 3, cs: 9, rs: 4, tc: 6, mc: 6, mr: 3 }} shape="slant-l" tone="red" num={3} tilt={-.8} className="cb-cast-title"
      overlay={<img className="cb-cutout cb-cutout-joker" src="/joker-transparent.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />}>
      <h2 className="cb-panel-title cb-panel-title-xl">Meet the people running this facility</h2>
      <p className="cb-narration cb-narration-light">Someone has to keep the asylum operational.</p>
    </Panel>

    <Panel span={{ c: 12, r: 2, tc: 12, mc: 6, mr: 2 }} shape="lean" tone="ink" num={4} className="cb-roster-panel">
      <Backdrop src="/asylum-aged-stone.webp" className="cb-bg-stone" />
      {people.length
        ? <LineUp people={people} />
        : <div className="cb-casting">
            <div className="cb-casting-faces" aria-hidden="true">{[0, 1, 2].map(i => <span key={i}><GrinMark /><b>?</b></span>)}</div>
            <Bubble tail="left" className="cb-casting-bubble">Personnel files are being prepared and will be published by the organizers.</Bubble>
          </div>}
      {showPlaceholders && !personnel.length && <p className="cb-note">Dev placeholder ID cards: no team members have been supplied. They show only on the development server.</p>}
    </Panel>
  </ComicPage>;
}

/** One ID card. Loop copies are decorative: hidden from assistive technology and skipped by Tab. */
function Mug({ p, i, copy, selected, onSelect }: { p: Person; i: number; copy?: boolean; selected: boolean; onSelect: (i: number, card: HTMLElement) => void }) {
  const tab = copy ? -1 : undefined;
  return <li className={`cb-mug${selected ? " is-selected" : ""}`} style={{ "--tilt": `${[-2, 1.5, -1, 2][i % 4]}deg` } as CSSProperties}>
    <button type="button" className="cb-mug-photo" tabIndex={tab} aria-pressed={selected} aria-label={`Select ${p.name}`}
      onClick={e => onSelect(i, e.currentTarget.closest("li") as HTMLElement)}>
      {p.photo ? <img src={p.photo} alt="" loading="lazy" draggable={false} /> : <GrinMark />}
      <span className="cb-mug-id" aria-hidden="true">ID-{String(i + 1).padStart(3, "0")}</span>
    </button>
    {selected && <span className="cb-mug-stamp" aria-hidden="true">Selected</span>}
    <p className="cb-mug-name">{p.name}</p>
    <p className="cb-mug-role">{p.role}</p>
    {p.email && <a className="cb-mug-link" href={`mailto:${p.email}`} tabIndex={tab} draggable={false}><Mail aria-hidden="true" size={14} /><span className="asy-sr">Email {p.name}: </span>{emailParts(p.email)[0]}<wbr />{emailParts(p.email)[1]}</a>}
    {p.phone && <a className="cb-mug-link" href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} tabIndex={tab} draggable={false}><Phone aria-hidden="true" size={14} /><span className="asy-sr">Call {p.name}: </span>{p.phone}</a>}
  </li>;
}

/**
 * The personnel line-up: ID cards in front of a police height chart in an endless strip. It drifts on its own
 * and can be dragged, swiped, scrolled or stepped with the arrows at any time (useInfiniteStrip drives the real
 * scroll position, so manual and automatic movement never fight). Tapping a face selects that person: the card
 * glides to the centre, gets a SELECTED stamp, and the drift stops until Play is pressed.
 * Reduced motion: no drift, but the strip still loops when stepped or scrolled.
 */
function LineUp({ people }: { people: Person[] }) {
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const { stripRef, trackRef, copies, index, dragging, step, centre } = useInfiniteStrip(people.length, paused);
  const [whoosh, setWhoosh] = useState<{ n: number; dir: 1 | -1; word: string }>({ n: 0, dir: 1, word: "" });
  const shout = (dir: 1 | -1, word: string) => setWhoosh(w => ({ n: w.n + 1, dir, word }));
  const move = (dir: 1 | -1) => { step(dir); shout(dir, "Whoosh!"); };
  const toggle = () => {
    if (paused) setSelected(null);
    setPaused(!paused);
    shout(1, paused ? "Roll it!" : "Freeze!");
  };
  const select = (i: number, card: HTMLElement) => {
    if (selected === i) { setSelected(null); setPaused(false); return; }
    setSelected(i); setPaused(true); centre(card); shout(1, "Gotcha!");
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  const chosen = selected === null ? null : people[selected];

  const list = (copy: boolean) => people.map((p, i) => <Mug key={`${p.name}-${i}`} p={p} i={i} copy={copy} selected={selected === i} onSelect={select} />);
  return <div className={`cb-lineup${paused ? " is-paused" : ""}${dragging ? " is-dragging" : ""}`}>
    <div className="cb-lineup-bar">
      <Caption tone="ink" className="cb-lineup-cap">The line-up · {people.length} on file</Caption>
      <div className="cb-lineup-controls">
        <span className="cb-lineup-count" aria-hidden="true">File {pad(index + 1)} / {pad(people.length)}</span>
        <button type="button" className="cb-lineup-btn" onClick={() => move(-1)} aria-label="Previous file"><ChevronLeft size={22} strokeWidth={3} aria-hidden="true" /></button>
        <button type="button" className="cb-lineup-play" aria-pressed={paused} onClick={toggle}>
          {paused ? <Play aria-hidden="true" size={16} strokeWidth={3} /> : <Pause aria-hidden="true" size={16} strokeWidth={3} />}
          <span>{paused ? "Play" : "Pause"}</span><span className="asy-sr"> the line-up</span>
        </button>
        <button type="button" className="cb-lineup-btn" onClick={() => move(1)} aria-label="Next file"><ChevronRight size={22} strokeWidth={3} aria-hidden="true" /></button>
      </div>
    </div>
    <div className="cb-lineup-stage">
      <div className="cb-lineup-scale" aria-hidden="true"><span>7ft</span><span>6ft</span><span>5ft</span><span>4ft</span><span>3ft</span></div>
      <div ref={stripRef} className="cb-lineup-strip" role="region" aria-label="Contact and support line-up. Use the arrow keys to move through it." tabIndex={0}>
        <div ref={trackRef} className="cb-lineup-track">
          <ul className="cb-roster cb-lineup-copy" aria-hidden="true">{list(true)}</ul>
          <ul className="cb-roster">{list(false)}</ul>
          {Array.from({ length: copies - 2 }, (_, c) => <ul key={c} className="cb-roster cb-lineup-copy" aria-hidden="true">{list(true)}</ul>)}
        </div>
      </div>
      {whoosh.n > 0 && <span key={whoosh.n} className={`cb-lineup-whoosh${whoosh.dir < 0 ? " is-back" : ""}`} aria-hidden="true">{whoosh.word}</span>}
    </div>
    <p className="cb-lineup-hint" aria-hidden="true">Drag or swipe the line-up · tap a face to pick a file</p>
    <p className="asy-sr" aria-live="polite">{chosen ? `${chosen.name}, ${chosen.role}, selected. The line-up is paused.` : ""}</p>
  </div>;
}

/* ───────── Page 6: communication (contact advertisement + location) ───────── */

function contactValue(block: ContactBlock) {
  if (!block.value) return <Pending>{block.placeholder}</Pending>;
  if (block.kind === "email") return <a href={`mailto:${block.value}`}>{block.value}</a>;
  if (block.kind === "phone") return <a href={`tel:${block.value.replace(/\s+/g, "")}`}>{block.value}</a>;
  if (block.kind === "url") return <a href={block.value} target="_blank" rel="noopener noreferrer">{block.value}</a>;
  return block.value;
}

type Field = "name" | "email" | "phone" | "subject" | "message";
type FormState = { status: "idle" | "sending" | "sent" | "error" | "offline"; message: string };

function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<FormState>({ status: "idle", message: "" });
  const sending = state.status === "sending";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    const next: Partial<Record<Field, string>> = {};
    if (!data.name?.trim()) next.name = "Enter your full name.";
    if (!data.email?.trim()) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) next.email = "Enter a valid email address, like name@example.com.";
    if (data.phone?.trim() && !/^[+\d][\d\s-]{6,}$/.test(data.phone.trim())) next.phone = "Use digits, spaces or dashes only.";
    if (!data.subject?.trim()) next.subject = "Add a subject.";
    if (!data.message?.trim() || data.message.trim().length < 10) next.message = "Write a message of at least 10 characters.";
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) { form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); setState({ status: "idle", message: "" }); return; }

    // Integration point: siteConfig.contactEndpoint. Without it nothing is sent, and the form says so.
    if (!siteConfig.contactEndpoint) {
      setState({ status: "offline", message: "Not sent. The transmission line is not connected yet, so this static site cannot deliver messages. Please use the contact details once they are published." });
      return;
    }
    setState({ status: "sending", message: "Sending transmission…" });
    try {
      const response = await fetch(siteConfig.contactEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setState({ status: "sent", message: "Transmission received by the server. The organizers will reply by email." });
    } catch {
      setState({ status: "error", message: "The transmission failed. Your message was not sent; please try again." });
    }
  };

  const field = (name: Field, label: string, props: { type?: string; required?: boolean; autoComplete?: string; textarea?: boolean }) => {
    const error = errors[name];
    const common = { id: `${id}-${name}`, name, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-${name}-error` : undefined, required: props.required, autoComplete: props.autoComplete };
    return <div className={`asy-field${props.textarea ? " asy-field-wide" : ""}`}>
      <label htmlFor={common.id}>{label}{props.required ? <span aria-hidden="true"> *</span> : <span className="asy-optional"> (optional)</span>}</label>
      {props.textarea ? <textarea rows={4} {...common} /> : <input type={props.type ?? "text"} {...common} />}
      {error && <p id={`${id}-${name}-error`} className="asy-field-error">{error}</p>}
    </div>;
  };

  return <form className="cb-coupon" noValidate onSubmit={event => void submit(event)} aria-describedby={`${id}-status`}>
    <p className="cb-coupon-head"><Scissors aria-hidden="true" size={18} /> Clip &amp; send · transmission coupon</p>
    <div className="asy-form-fields">
      {field("name", "Full name", { required: true, autoComplete: "name" })}
      {field("email", "Email address", { type: "email", required: true, autoComplete: "email" })}
      {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
      {field("subject", "Subject", { required: true })}
      {field("message", "Message", { required: true, textarea: true })}
    </div>
    <button type="submit" className="asy-btn asy-btn-red" disabled={sending} aria-disabled={sending}><Send aria-hidden="true" size={18} /> {sending ? "Sending…" : "Send transmission"}</button>
    <p id={`${id}-status`} role="status" aria-live="polite" className={`asy-form-status asy-form-${state.status}`}>{state.message}</p>
  </form>;
}

function PageSixContact() {
  const address: [string, string | null][] = [
    ["Institution", siteConfig.collegeName], ["Department", siteConfig.departmentName], ["Area", siteConfig.campus], ["City", siteConfig.city],
    ["District", siteConfig.district], ["State", siteConfig.state], ["Country", siteConfig.country], ["Postal code", siteConfig.postalCode],
    ["Parking", siteConfig.parking], ["Entry", siteConfig.entryInstructions], ["Event-day directions", siteConfig.directions],
  ];
  return <ComicPage id="asy-contact" number={7} title="Communication" labelledBy="asy-contact-title" next="One last thing before the doors close…" tabIndex={-1}>
    <Panel span={{ c: 7, r: 8, cs: 1, rs: 1, tc: 12, tr: 7, mc: 6, mr: 9 }} shape="wedge-t" tone="paper" num={1} className="cb-advert"
      overlay={<div className="cb-advert-burst" aria-hidden="true"><Boom fill="#e3102b" /><span>Free!<small>No stamp needed</small></span></div>}>
      <img className="cb-advert-figure" src="/joker-walking-ink.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <p className="cb-advert-kicker">An announcement from the facility</p>
      <h2 id="asy-contact-title" className="cb-advert-title">Lost? Confused? <em>Contact the facility.</em></h2>
      <p className="cb-advert-lead">Every question has an answer. Every visitor has a contact point.</p>
      <ContactForm />
    </Panel>

    <Panel span={{ c: 5, r: 4, cs: 8, rs: 1, tc: 12, mc: 6, mr: 5 }} shape="jag-l" tone="purple" num={2} tilt={.8} className="cb-hotline"
      overlay={<><Sfx className="cb-sfx-pop cb-sfx-ring">Ring! Ring!</Sfx><figure className="cb-hotline-photo" aria-hidden="true"><img src="/seriousGraffiti.webp" alt="" loading="lazy" decoding="async" /><figcaption>Caller ID: unknown</figcaption></figure></>}>
      <h3 className="cb-panel-title">The hotline directory</h3>
      <ul className="cb-hotline-list">
        {contactBlocks.map(block => <li key={block.label}>
          {block.kind === "phone" ? <Phone aria-hidden="true" size={18} /> : <Mail aria-hidden="true" size={18} />}
          <div><p className="cb-hotline-label">{block.label}</p><p className="cb-hotline-value">{contactValue(block)}</p></div>
        </li>)}
      </ul>
    </Panel>

    <Panel span={{ c: 5, r: 4, cs: 8, rs: 5, tc: 12, mc: 6, mr: 6 }} shape="slant-l" tone="ink" num={3} tilt={-.6} className="cb-location"
      overlay={<InkArrow className="cb-location-arrow" />}>
      <Backdrop src="/arkham-overlook.webp" pos="50% 40%" className="cb-bg-overlook" />
      <h2 className="cb-panel-title">Find your way into the asylum</h2>
      <dl className="cb-address">{address.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl>
      <a className="asy-btn asy-btn-red cb-directions" href={directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" size={20} /> Get directions<span className="asy-sr"> (opens Google Maps)</span></a>
    </Panel>

    <Panel span={{ c: 12, r: 5, tc: 12, mc: 6, mr: 5 }} shape="lean" tone="night" bleed num={4} className="cb-map-panel"
      overlay={<Caption tone="green" className="cb-map-cap"><MapPin aria-hidden="true" size={16} /> X marks the facility: {siteConfig.collegeName}, {siteConfig.campus}</Caption>}>
      <Backdrop src="/arkham-asylum-reference.webp" pos="50% 60%" />
      <iframe title={`Map showing ${siteConfig.collegeName}, ${siteConfig.campus}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </Panel>
  </ComicPage>;
}

/* ───────── Page 7: the final splash ───────── */

function PageSevenFinal() {
  return <ComicPage number={8} title="The final page" labelledBy="asy-final-title">
    <Panel span={{ c: 12, r: 6, tc: 12, mc: 6, mr: 8 }} shape="wedge-b" tone="purple" bleed className="cb-splash"
      overlay={<><Sfx className="cb-sfx-pop cb-sfx-knock">Knock knock!</Sfx><Caption tone="ink" className="cb-the-end">The end…?</Caption></>}>
      <Backdrop src="/joker-flag-scene.webp" pos="78% 50%" className="cb-bg-splash" />
      <div className="cb-splash-lines" aria-hidden="true" />
      <div className="cb-splash-ink" aria-hidden="true" />
      <div className="cb-splash-inner">
        <Caption tone="red">Issue #{issue} · Final page</Caption>
        <GrinMark className="cb-splash-grin" />
        <h2 id="asy-final-title" className="cb-splash-title">The doors won’t stay open forever.</h2>
        <Bubble tail="down" className="cb-splash-bubble">Your admission to the asylum is waiting. Choose your challenge and become part of the story.</Bubble>
        <div className="cb-actions">
          {/* Each event has its own registration form, so registering starts from the event files. */}
          {siteConfig.registrationUrl
            ? <BurstLink href={siteConfig.registrationUrl}>Register now</BurstLink>
            : <BurstLink to={COMIC_EVENTS}>Pick your event &amp; register</BurstLink>}
          {siteConfig.registrationUrl && <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore all events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>}
        </div>
      </div>
    </Panel>
  </ComicPage>;
}
