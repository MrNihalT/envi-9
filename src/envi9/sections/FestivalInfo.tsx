import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { EventQRModal } from "../components/EventQRModal";
import jokerArtwork from "../assets/joker-playing-card.jpg";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";
// Text suits stay crisp at small sizes; the icon versions read as near-identical blobs.
import { cardArt, categorySuits } from "../data/eventMeta";

const allEvents = events as Envi9Event[];

/** Each card's cell in the natural (unfocused) grid, in 0-based track indices. */
type Cell = { column: number; row: number; columnSpan: number; rowSpan: number };

/** Focus layout tuning. The focused card's tracks grow by these factors; the others shrink so totals stay equal. */
const FOCUS = { columnGrow: 1.7, rowGrow: 1.6, minColumn: .55, minRow: .7 };

/** Track weights that sum to `count`, with tracks [start, start + span) enlarged. */
function trackWeights(count: number, start: number, span: number, grow: number, min: number) {
  const rest = count - span;
  if (rest <= 0) return Array<number>(count).fill(1);
  const big = Math.min(grow, (count - min * rest) / span);
  const small = (count - big * span) / rest;
  return Array.from({ length: count }, (_, index) => index >= start && index < start + span ? big : small);
}

/** Index of the resolved track containing `offset` (px), from a computed grid-template list. */
function trackAt(sizes: number[], gap: number, offset: number) {
  let edge = 0;
  for (let index = 0; index < sizes.length; index++) {
    edge += sizes[index] + gap;
    if (offset < edge - gap / 2) return index;
  }
  return sizes.length - 1;
}

/**
 * Focus grid: cards never move or change order. Hovering or focusing a card widens its column(s) and
 * row(s) and narrows the others, and a CSS transition on grid-template-columns/rows animates that.
 * The grid keeps its measured height, so content below does not shift, and because the focused card grows
 * around itself it stays under the pointer.
 */
function useFocusGrid() {
  const gridRef = useRef<HTMLOListElement>(null);
  const cells = useRef(new Map<string, Cell>());
  const shape = useRef({ columns: 0, rows: 0 });
  const focused = useRef<string | null>(null);
  const timer = useRef<number>();
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const apply = useCallback(() => {
    const grid = gridRef.current;
    const { columns, rows } = shape.current;
    if (!grid || !columns) return;
    const cell = focused.current ? cells.current.get(focused.current) : undefined;
    const columnWeights = cell ? trackWeights(columns, cell.column, cell.columnSpan, FOCUS.columnGrow, FOCUS.minColumn) : Array<number>(columns).fill(1);
    const rowWeights = cell ? trackWeights(rows, cell.row, cell.rowSpan, FOCUS.rowGrow, FOCUS.minRow) : Array<number>(rows).fill(1);
    // minmax(0, ...) lets a track shrink below its cards' content size; each card clips its own overflow.
    grid.style.gridTemplateColumns = columnWeights.map(weight => `minmax(0, ${weight.toFixed(3)}fr)`).join(" ");
    grid.style.gridTemplateRows = rowWeights.map(weight => `minmax(0, ${weight.toFixed(3)}fr)`).join(" ");
  }, []);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || matchMedia("(max-width: 760px), (hover: none)").matches) return;
    let lastWidth = -1;

    // Read the natural layout once per width: column/row count, total height and every card's cell.
    const measure = () => {
      if (grid.clientWidth === lastWidth) return;
      lastWidth = grid.clientWidth;
      delete grid.dataset.focusGrid;
      grid.style.gridTemplateColumns = grid.style.gridTemplateRows = grid.style.height = "";
      const style = getComputedStyle(grid);
      const columnSizes = style.gridTemplateColumns.split(" ").map(parseFloat);
      const rowSizes = style.gridTemplateRows.split(" ").map(parseFloat);
      const columnGap = parseFloat(style.columnGap) || 0;
      const rowGap = parseFloat(style.rowGap) || 0;
      shape.current = { columns: columnSizes.length, rows: rowSizes.length };
      cells.current.clear();
      for (const item of Array.from(grid.children) as HTMLElement[]) {
        const column = trackAt(columnSizes, columnGap, item.offsetLeft);
        const row = trackAt(rowSizes, rowGap, item.offsetTop);
        cells.current.set(item.dataset.id!, {
          column,
          row,
          columnSpan: trackAt(columnSizes, columnGap, item.offsetLeft + item.offsetWidth - 1) - column + 1,
          rowSpan: trackAt(rowSizes, rowGap, item.offsetTop + item.offsetHeight - 1) - row + 1,
        });
      }
      grid.style.height = `${grid.offsetHeight}px`;
      grid.dataset.focusGrid = "";
      apply();
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(grid);
    return () => {
      resize.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [apply]);

  const focus = useCallback((id: string | null, delay = 0) => {
    window.clearTimeout(timer.current);
    const run = () => {
      if (focused.current === id) return;
      focused.current = id;
      setFocusedId(id);
      apply();
    };
    if (delay) timer.current = window.setTimeout(run, delay);
    else run();
  }, [apply]);

  return { gridRef, focusedId, focus };
}

export function EventFiles() {
  const [selectedEvent, setSelectedEvent] = useState<Envi9Event | null>(null);
  const { gridRef, focusedId, focus } = useFocusGrid();
  return <section id="event-files" className="event-files-section" aria-labelledby="footer-events-title">
    <div className="wrap">
      <div className="footer-event-heading">
        <div><p className="kicker"><span className="pink-rule"/> THE EVENT FILES</p><h2 id="footer-events-title">All ten events.</h2></div>
        <p className="footer-event-note"><span className="footer-event-status" aria-hidden="true"/>Event formats, rules, and prize pools are listed inside each file.</p>
      </div>
      <ol ref={gridRef} className="footer-event-grid"
        onPointerLeave={event => { if (event.pointerType !== "touch") focus(null, 180); }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focus(null); }}>{allEvents.map((event, index) => {
        const suit = categorySuits[event.category];
        const featured = event.id === "hackathon";
        const art = cardArt[event.id];
        const file = String(index + 1).padStart(2, "0");
        return <li key={event.id} data-id={event.id} className={featured ? "footer-event-featured-item" : undefined}
          data-expanded={focusedId === event.id ? "" : undefined}
          onPointerEnter={pointer => { if (pointer.pointerType !== "touch") focus(event.id, 90); }}
          onFocus={focusEvent => { if (focusEvent.target.matches(":focus-visible")) focus(event.id); }}>
          <button className={`footer-event-card${featured ? " footer-event-card-featured" : ""}${art ? " footer-event-card-art" : ""}`} data-category={event.category} type="button" onClick={click => {
            click.currentTarget.focus({ preventScroll: true });
            setSelectedEvent(event);
          }} aria-label={`Open the ${event.title} event file${featured ? " (main event)" : ""}, ${event.category}`}>
            <span className="footer-event-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
            {!featured && <span className="footer-event-corner footer-event-corner-end" aria-hidden="true"><b>{file}</b>{suit}</span>}
            {!featured && art && <span className="footer-event-photo" aria-hidden="true"><img src={art.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: art.focus }}/></span>}
            {!featured && <span className="footer-event-watermark" aria-hidden="true">{suit}</span>}
            <span className="footer-event-content">
              <small>{featured ? `Main event · ${event.category}` : event.category}</small>
              <strong>{event.title}</strong>
              {featured && <span className="footer-event-lead">Format, schedule and registration will be announced.</span>}
              {!featured && <span className="footer-event-more" aria-hidden="true">{event.kind} · {event.description}</span>}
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

export function FestivalInfo() {
  return <footer id="info" className="info">
    <div className="wrap footer-callout">THE GATES<br/><em>ARE OPEN.</em><span>THE NEXT MOVE IS YOURS.</span></div>
    <div id="location" className="wrap info-grid">
      <div><p className="kicker"><span className="pink-rule"/> THE REAL-WORLD LOCATION</p>
        <h2 className="section-title">Find us in <em>Devagiri.</em></h2></div>
      <address><strong>Department of Computer Science</strong><br/>St. Joseph’s College (Autonomous)<br/>Devagiri, Calicut, Kerala<br/>
        <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=St.+Joseph%27s+College+Devagiri+Calicut"><MapPin size={15}/>Find the college on Maps</a></address>
    </div>
    <div className="wrap footer-base"><a href="#top" aria-label="Envi 9 home"><BrandMark/></a><a href="#top">Back to top</a></div>
  </footer>;
}
