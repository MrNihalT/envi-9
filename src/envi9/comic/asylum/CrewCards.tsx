import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { crew } from "./data/switchboard";
import { DevModal } from "./DevModal";

/** Character art from public/envi9/images/characters, as small copies in public/envi9/images/footer/cards (150×200, named by the first
 *  12 characters of the source file). Mixed so neighbouring cards rarely show the same character. */
const ART = [
  "/images/footer/cards/harley.webp",
  "/images/footer/cards/0bff5e1d739f.webp",
  "/images/footer/cards/riddler.webp",
  "/images/footer/cards/5d62141798a8.webp",
  "/images/footer/cards/scarecrow.webp",
  "/images/footer/cards/608196c11a36.webp",
  "/images/footer/cards/bane.webp",
  "/images/footer/cards/67de6b216057.webp",
  "/images/footer/cards/penguin.webp",
  "/images/footer/cards/6a5fd710816d.webp",
  "/images/footer/cards/twoface.webp",
  "/images/footer/cards/a5ec786205f7.webp",
  "/images/footer/cards/quinn.webp",
  "/images/footer/cards/aef1f6085a35.webp",
  "/images/footer/cards/scarecrowArk.webp",
  "/images/footer/cards/be47cff5b788.webp",
  "/images/footer/cards/constantine.webp",
  "/images/footer/cards/2b81b8ac750b.webp",
  "/images/footer/cards/scarecrowDar.webp",
];

/**
 * The footer's three developer cards. Each deals a new picture every second with a quick card-turn; hovering or
 * focusing a card stops it on that developer's portrait. Clicking opens that developer's own file.
 * The deal only runs while the footer is on screen, and not at all under reduced motion.
 */
export function CrewCards() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() === true;
  const [tick, setTick] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(node);
    // Warm the cache so each change is instant.
    ART.forEach(src => { const img = new Image(); img.src = src; });
    crew.forEach(member => { if (member.card) { const img = new Image(); img.src = member.card; } });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !visible || open !== null) return;
    const id = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [reduced, visible, open]);

  // Cards keep their own place in the deck: a held card is skipped, the others keep dealing.
  const offsets = useRef(crew.map((_, i) => i * 4));
  const prevTick = useRef(tick);
  if (prevTick.current !== tick) {
    const step = tick - prevTick.current;
    offsets.current = offsets.current.map((o, i) => (i === held ? o : o + step));
    prevTick.current = tick;
  }

  return <div ref={root} className="cbf-crew">
    {crew.map((member, i) => {
      const showDev = held === i && member.card;
      return <button key={member.ext.id} type="button" className={showDev ? "cbf-crew-card is-dev" : "cbf-crew-card"}
        aria-label={`${member.ext.title}, ${member.ext.subtitle}: open profile`} aria-haspopup="dialog"
        onMouseEnter={() => setHeld(i)} onMouseLeave={() => setHeld(h => (h === i ? null : h))}
        onFocus={() => setHeld(i)} onBlur={() => setHeld(h => (h === i ? null : h))}
        onClick={() => setOpen(i)}>
        {/* Keyed by source, so every change mounts a fresh image and replays the turn. */}
        {(() => { const src = showDev ? member.card : ART[offsets.current[i] % ART.length]; return <img key={src} src={src} alt="" width="150" height="200" decoding="async" />; })()}
      </button>;
    })}
    <AnimatePresence>
      {open !== null && crew[open] && <DevModal member={crew[open]} index={open} onClose={() => setOpen(null)} />}
    </AnimatePresence>
  </div>;
}
