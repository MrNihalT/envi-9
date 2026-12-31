import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { crew } from "./data/switchboard";
import { ROGUE_CARDS as ART } from "../../data/rogueCards";
import "./crew-cards.css";

// The developer file brings its own fonts and styles, so it loads with the cards rather than with the page.
const loadFile = () => import("./DevModal");
const DevModal = lazy(() => loadFile().then(module => ({ default: module.DevModal })));

/**
 * The three developer cards in the comic footer and the main site footer. Each deals a new picture every second with a quick card-turn; hovering or
 * focusing a card stops it on that developer's portrait. Clicking opens that developer's own file.
 * The deal only runs while the footer is on screen, and not at all under reduced motion.
 * Pictures load when the footer comes near. `portal` opens the file outside the page, away from the main site's styles.
 * `unhurried` turns one card at a time, so each picture stays for a few seconds.
 */
export function CrewCards({ portal = false, unhurried = false }: { portal?: boolean; unhurried?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() === true;
  const [tick, setTick] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(node);
    const approach = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      approach.disconnect();
      setNear(true);
      // Warm the cache so each change is instant.
      [...ART, ...crew.map(member => member.card)].forEach(src => { if (src) new Image().src = src; });
      loadFile().catch(() => { /* Opening a card tries again. */ });
    }, { rootMargin: "800px 0px" });
    approach.observe(node);
    return () => { io.disconnect(); approach.disconnect(); };
  }, []);

  useEffect(() => {
    if (reduced || !visible || open !== null) return;
    const id = window.setInterval(() => setTick(t => t + 1), unhurried ? 1200 : 1000);
    return () => window.clearInterval(id);
  }, [reduced, visible, open, unhurried]);

  // Cards keep their own place in the deck: a held card is skipped, the others keep dealing.
  const offsets = useRef(crew.map((_, i) => i * 4));
  const prevTick = useRef(tick);
  if (prevTick.current !== tick) {
    const step = tick - prevTick.current;
    offsets.current = offsets.current.map((o, i) => (i === held || (unhurried && tick % crew.length !== i) ? o : o + step));
    prevTick.current = tick;
  }

  const file = <Suspense fallback={null}>
    <AnimatePresence>
      {open !== null && crew[open] && <DevModal key={open} member={crew[open]} index={open} onClose={() => setOpen(null)} />}
    </AnimatePresence>
  </Suspense>;

  return <div ref={root} className="cbf-crew">
    {crew.map((member, i) => {
      const showDev = held === i && member.card;
      return <button key={member.ext.id} type="button" className={showDev ? "cbf-crew-card is-dev" : "cbf-crew-card"}
        aria-label={`${member.ext.title}, ${member.ext.subtitle}: open profile`} aria-haspopup="dialog"
        onMouseEnter={() => setHeld(i)} onMouseLeave={() => setHeld(h => (h === i ? null : h))}
        onFocus={() => setHeld(i)} onBlur={() => setHeld(h => (h === i ? null : h))}
        onClick={() => setOpen(i)}>
        {/* Keyed by source, so every change mounts a fresh image and replays the turn. */}
        {near && (() => { const src = showDev ? member.card : ART[offsets.current[i] % ART.length]; return <img key={src} src={src} alt="" width="150" height="200" decoding="async" />; })()}
      </button>;
    })}
    {portal ? createPortal(file, document.body) : file}
  </div>;
}
