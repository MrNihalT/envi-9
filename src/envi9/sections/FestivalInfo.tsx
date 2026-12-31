import { useState, type PointerEvent } from "react";
import { EventQRModal } from "../components/EventQRModal";
import jokerArtwork from "../assets/joker-playing-card.webp";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";
// Text suits stay crisp at small sizes; the icon versions read as near-identical blobs.
import { cardArt } from "../data/eventMeta";

const allEvents = events as Envi9Event[];

function inspectFrame(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const frame = event.currentTarget;
  const bounds = frame.getBoundingClientRect();
  frame.style.setProperty("--frame-y", `${(event.clientX - bounds.left - bounds.width / 2) / bounds.width * 8}deg`);
  frame.style.setProperty("--frame-x", `${-(event.clientY - bounds.top - bounds.height / 2) / bounds.height * 6}deg`);
}

function settleFrame(event: PointerEvent<HTMLButtonElement>) {
  event.currentTarget.style.removeProperty("--frame-x");
  event.currentTarget.style.removeProperty("--frame-y");
}

export function EventFiles() {
  const [selectedEvent, setSelectedEvent] = useState<Envi9Event | null>(null);
  return <section id="event-files" className="event-files-section" aria-labelledby="footer-events-title">
    <div className="wrap">
      <div className="footer-event-heading">
        <div><h2 id="footer-events-title">Event files</h2></div>
        <p className="footer-event-note">Event formats, rules, and prize pools are listed inside each file.</p>
      </div>
      <ol className="footer-event-grid">{allEvents.map((event, index) => {
        const featured = event.id === "hackathon";
        const art = cardArt[event.id];
        const file = String(index + 1).padStart(2, "0");
        return <li key={event.id} className={featured ? "footer-event-featured-item" : undefined}>
          <button className={`footer-event-card${featured ? " footer-event-card-featured" : ""}${art ? " footer-event-card-art" : ""}`} data-category={event.category} data-event={event.id} type="button" onPointerMove={inspectFrame} onPointerLeave={settleFrame} onClick={click => {
            click.currentTarget.focus({ preventScroll: true });
            setSelectedEvent(event);
          }} aria-label={`Open the ${event.title} event file${featured ? " (main event)" : ""}, ${event.category}`}>
            <span className="footer-event-corner" aria-hidden="true"><b>{file}</b></span>
            {!featured && art && <span className="footer-event-photo" aria-hidden="true"><img src={art.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: art.focus }}/></span>}
            <span className="footer-event-content">
              <span className="footer-event-label">
                <small>{featured ? "Main event" : event.kind}</small>
                <strong>{event.title}</strong>
              </span>
              {featured && <span className="footer-event-lead">{event.description}</span>}
              {!featured && <span className="footer-event-more" aria-hidden="true">{event.description}</span>}
              <span className="footer-event-open" aria-hidden="true">Open file</span>
            </span>
            {featured && <span className="footer-event-art"><img src={jokerArtwork} alt="" width="1920" height="1080" loading="lazy"/></span>}
          </button>
        </li>;
      })}</ol>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => setSelectedEvent(null)}/>
  </section>;
}
