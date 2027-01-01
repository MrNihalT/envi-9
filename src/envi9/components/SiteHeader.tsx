import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Spade, X } from "lucide-react";
import { onPhase } from "../scene/loopDirector";

const links = [
  { href: "#hall", label: "Experience" },
  { href: "#event-files", label: "Events" },
  { href: "#schedule", label: "Schedule" },
  { href: "#past-events", label: "Archive" },
  { href: "#location", label: "Visit" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links
      .map(link => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target.id) setActiveHash(`#${visible[0].target.id}`);
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.15, 0.4] });
    sections.forEach(section => observer.observe(section));
    // The front belongs to no link, on the first visit and after every lap.
    const stop = onPhase(phase => { if (phase === "front") setActiveHash(""); });
    return () => { observer.disconnect(); stop(); };
  }, []);

  useEffect(() => {
    let previousY = window.scrollY;
    let direction = 0;
    let distance = 0;
    const journey = document.querySelector(".asylum-journey");
    const mobile = matchMedia("(max-width: 760px)");
    let journeyEnd = 0;
    const measureJourney = () => {
      journeyEnd = journey ? journey.getBoundingClientRect().bottom + window.scrollY : 0;
    };
    const updateVisibility = () => {
      const currentY = window.scrollY;
      const delta = currentY - previousY;
      previousY = currentY;
      // Stays visible through the 3D journey so event registration is one tap away.
      const inJourney = currentY + window.innerHeight < journeyEnd;
      if (open || currentY < 80 || !mobile.matches || inJourney) {
        setHidden(false);
        distance = 0;
        return;
      }
      if (Math.abs(delta) < 2) return;
      const nextDirection = Math.sign(delta);
      distance = nextDirection === direction ? distance + Math.abs(delta) : Math.abs(delta);
      direction = nextDirection;
      if (distance < 16) return;
      setHidden(nextDirection > 0);
      distance = 0;
    };
    const refresh = () => { measureJourney(); updateVisibility(); };
    measureJourney();
    const resize = new ResizeObserver(refresh);
    if (journey) resize.observe(journey);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", refresh);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", refresh);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return <header className="site-header" data-hidden={hidden && !open} onFocusCapture={() => setHidden(false)}>
    <div className="site-header-inner">
      <a className="site-header-brand" href="#top" aria-label="ENVI 9 home">ENVI<span>9</span><small>THE WILD CARD EDITION</small></a>
      <nav className="site-header-nav" aria-label="Main navigation">
        {links.map(link => <a key={link.href} href={link.href} aria-current={activeHash === link.href ? "location" : undefined}>{link.label}</a>)}
      </nav>
      <div className="site-header-actions">
        <a className="site-header-register" href="#event-files" aria-label="Quick register: browse event files" onClick={() => setOpen(false)}>
          <span className="register-ticket-mark" aria-hidden="true"><Spade size={15}/></span>
          <span>Quick register</span><ArrowUpRight className="register-ticket-arrow" aria-hidden="true" size={15}/>
        </a>
        <button ref={menuButton} className="site-header-menu-button" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu" onClick={() => setOpen(value => !value)}>
          {open ? <X aria-hidden="true" size={22}/> : <Menu aria-hidden="true" size={22}/>}
        </button>
      </div>
    </div>
    <nav id="mobile-site-menu" className="site-header-mobile-menu" aria-label="Mobile navigation" hidden={!open}>
      {links.map(link => <a key={link.href} href={link.href} aria-current={activeHash === link.href ? "location" : undefined} onClick={() => setOpen(false)}>{link.label}</a>)}
    </nav>
  </header>;
}
