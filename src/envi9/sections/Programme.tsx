import { useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";
import { EventQRModal } from "../components/EventQRModal";
import { known } from "../data/eventMeta";
import "../styles/schedule.css";

const programme: Envi9Event[] = events;
const previewImages = ["/arkham-gate-cinematic.webp", "/arkham-hall-cinematic.webp", "/arkham-overlook.webp", "/joker-cinema.webp", "/harley-cinema.jpg", "/arkham-asylum-reference.webp"];
const categories = ["Build", "Battle", "Create", "Explore"] as const;
type CategoryFilter = (typeof categories)[number];
function hasPayment(event: Envi9Event) {
  const p = event.payment;
  return Boolean(!event.preview && event.fee.trim() && p?.upiId.trim() && p.payeeName.trim() && p.qrSrc.trim());
}

export function EventsSection() {
  const section = useRef<HTMLElement>(null);
  const [selection, select] = useState<Envi9Event | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("Build");
  const reduce = useReducedMotion();
  const visible = programme.filter(event => event.category === category);
  useGSAP((_, contextSafe) => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = section.current!.querySelectorAll(".event-card");
      if (!cards.length) return;
      ScrollTrigger.batch(cards, {once:true, start:"top 96%", onEnter:contextSafe((batch: Element[]) => {
        gsap.from(batch, {y:28,opacity:0,stagger:.06,duration:.58,ease:"power2.out",clearProps:"transform,opacity"});
      })});
    });
    return () => media.revert();
  }, {scope:section});
  return <section id="events" ref={section} aria-labelledby="events-title" className="programme-section wrap">
    <p className="kicker"><span className="pink-rule"/> INSIDE THE ASYLUM</p>
    <div className="programme-heading"><h2 className="section-title" id="events-title">Choose your <em>challenge.</em></h2><p>Ten events await inside Arkham.</p></div>
    <div className="preview-banner" role="note"><span className="preview-spark" aria-hidden="true">✦</span><p><strong>Preview lineup.</strong> Event names are supplied by the organizers. Formats, dates, times, fees, venues and registration details will be confirmed.</p></div>
    <div className="event-filters" role="group" aria-label="Filter events">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
      {category === item && <motion.span className="event-filter-active" layoutId="event-filter" transition={reduce ? {duration:0} : {type:"spring",stiffness:360,damping:32}}/>}
      <span>{item}</span><small>{programme.filter(event => event.category === item).length}</small>
    </button>)}</div>
    <div className="event-grid" aria-live="polite">{visible.map((e,i) =>
      <article className="event-card" key={e.id} style={{"--card-index":i} as React.CSSProperties}>
        <div className="event-poster"><img src={e.preview ? previewImages[programme.indexOf(e) % previewImages.length] : e.poster} alt="" width="1792" height="1024" loading="lazy"/><span className="poster-index">FILE {String(programme.indexOf(e)+1).padStart(2,"0")}</span><span className="poster-suit" aria-hidden="true">✕</span><span className="poster-overlay" aria-hidden="true"/></div>
        <div className="event-card-body"><div className="event-meta"><span>{e.kind}</span><span>{e.day ? `DAY ${e.day}` : "DAY TBA"} / {e.time}</span></div>
          <h3>{e.title}</h3><p>{e.description}</p>
          <button className="event-open" type="button" onClick={() => select(e)} aria-label={`Explore ${e.title}`}><span>{hasPayment(e) ? "Register / Pay" : "Explore event"}</span><ArrowUpRight aria-hidden="true" size={19}/></button>
        </div>
      </article>)}</div>
    <EventQRModal event={selection} onClose={() => select(null)}/>
  </section>;
}

const days = [
  { id: 1, date: "Jan 11", label: "School science fest" },
  { id: 2, date: "Jan 12", label: "ENVI events" },
] as const;
const preEvents = programme.filter(event => event.preEvent);

function scheduleOrder(event: Envi9Event) {
  const start = /^(\d{1,2}):(\d{2}) ([AP]M)/.exec(event.time);
  if (!start) return known(event.time) ? 1440 : 1441;
  return ((Number(start[1]) % 12) + (start[3] === "PM" ? 12 : 0)) * 60 + Number(start[2]);
}

function ScheduleEntries({ events, open }: { events: Envi9Event[]; open: (event: Envi9Event) => void }) {
  return <ol className="schedule-entries" role="list">
    {events.map(event => {
      const time = known(event.time)?.replace(/(\d:\d{2} [AP]M\s*[–-]\s*\d{1,2}:\d{2} [AP]M)\s*\(3 hrs\)/, "$1");
      const venue = known(event.venue);
      return <li key={event.id}>
        <button type="button" className="schedule-entry" aria-haspopup="dialog" onClick={click => {
          click.currentTarget.focus({ preventScroll: true });
          open(event);
        }}>
          <span className="schedule-entry-time"><Clock3 size={17} aria-hidden="true" /> <strong>{time ?? "Time to be announced"}</strong></span>
          <span className="schedule-entry-name">
            <strong>{event.title}</strong>
            {event.kind !== event.title && <span>{event.kind}</span>}
          </span>
          <span className="schedule-entry-venue"><MapPin size={17} aria-hidden="true" /> <strong>{venue ?? "Venue to be announced"}</strong></span>
          <ArrowUpRight className="schedule-entry-arrow" size={18} aria-hidden="true" />
        </button>
      </li>;
    })}
  </ol>;
}

export function ScheduleTimeline() {
  const [day, setDay] = useState<1 | 2>(2);
  const [selection, select] = useState<Envi9Event | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const entries = programme.filter(event => event.day === day && !event.preEvent)
    .sort((a, b) => scheduleOrder(a) - scheduleOrder(b));

  function keyboard(e: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 1 : e.key === "End" ? 2 : day === 1 ? 2 : 1;
    setDay(next);
    tabs.current?.querySelector<HTMLButtonElement>(`#day-${next}`)?.focus();
  }

  return <section id="schedule" className="schedule-section wrap" aria-labelledby="schedule-title">
    <div className="schedule-watermark" aria-hidden="true">AFTER DARK.</div>
    <div className="schedule-head">
      <div>
        <p className="kicker"><CalendarDays size={16} aria-hidden="true" /> JANUARY 11–12, 2027</p>
        <h2 className="section-title" id="schedule-title">The <em>schedule.</em></h2>
      </div>
      <div className="schedule-days" role="tablist" aria-label="Festival day" ref={tabs}>
        {days.map(({ id, date, label }) => <button type="button" key={id} id={`day-${id}`} role="tab"
          aria-selected={day === id} aria-controls={`programme-${id}`} tabIndex={id === day ? 0 : -1}
          onClick={() => setDay(id)} onKeyDown={keyboard}>
          {id === day && <motion.span className="schedule-day-glass" layoutId="festival-day" aria-hidden="true" transition={{ duration: reduce ? 0 : .2 }} />}
          <strong>{date}</strong>
          <span>{label}</span>
        </button>)}
      </div>
    </div>
    {days.map(({ id, label, date }) => <div key={id} role="tabpanel" id={`programme-${id}`} aria-labelledby={`day-${id}`} hidden={id !== day}>
      {id === day && <motion.div className="schedule-programme" initial={reduce ? false : { opacity: .65, y: 5 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .2 }}>
        <header className="schedule-programme-head">
          <h3>{label}</h3>
          <span>{date}, 2027</span>
        </header>
        {entries.length ? <>
          <ScheduleEntries events={entries} open={select} />
          <p className="schedule-programme-note"><strong>Hackathon and Quiz:</strong> times and venues are pending.</p>
        </> : <p className="schedule-programme-note">The school science fest is for school students. The programme and times will be announced.</p>}
      </motion.div>}
    </div>)}
    {preEvents.length > 0 && <section className="schedule-programme schedule-pre-event" aria-labelledby="schedule-pre-event-title">
      <header className="schedule-programme-head">
        <h3 id="schedule-pre-event-title">Pre-event</h3>
        <span>Date to be announced</span>
      </header>
      <ScheduleEntries events={preEvents} open={select} />
    </section>}
    <EventQRModal event={selection} onClose={() => select(null)} />
  </section>;
}
