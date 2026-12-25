import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { PageLink } from "./link";
import { siteConfig, socialLinks } from "./data/siteConfig";
import { COMIC_EVENTS, COMIC_HOME, homeSection, type ComicRoute } from "./routes";
import { JesterCard } from "./ui";
import { crew } from "./data/switchboard";
import { CrewCards } from "./CrewCards";
import "./footer.css";

const sections = [
  { id: "asy-top", label: "Home" },
  { id: "asy-archive", label: "Archive" },
  { id: "events", label: "Events" },
  { id: "asy-sponsors", label: "Sponsors" },
  { id: "asy-support", label: "Support" },
  { id: "asy-contact", label: "Contact" },
];

function NavLink({ id, label, route, active, onPick }: { id: string; label: string; route: ComicRoute; active: boolean; onPick: () => void }) {
  const current = active ? { "aria-current": "true" as const } : {};
  if (id === "events") return <PageLink to={COMIC_EVENTS} onClick={onPick} {...(route.view !== "home" ? { "aria-current": "page" as const } : {})}>{label}</PageLink>;
  if (route.view === "home") return <a href={`#${id}`} onClick={onPick} {...current}>{label}</a>;
  return <PageLink to={id === "asy-top" ? COMIC_HOME : homeSection(id)} onClick={onPick}>{label}</PageLink>;
}

/** Sticky security-terminal navbar. Active section tracking runs only on the home view. */
export function AsylumNav({ route }: { route: ComicRoute }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("asy-top");

  useEffect(() => {
    if (route.view !== "home") return;
    const targets = sections.map(s => document.getElementById(s.id)).filter((n): n is HTMLElement => Boolean(n));
    // Track every observed section; with comic pages in between (evidence wall, finale) no link may be current.
    const inView = new Set<string>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id));
      setActive(targets.find(t => inView.has(t.id))?.id ?? "");
    }, { rootMargin: "-35% 0px -55% 0px", threshold: [0, .25, .5] });
    targets.forEach(t => observer.observe(t));
    return () => observer.disconnect();
  }, [route.view]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const cta = siteConfig.registrationUrl
    ? <a className="asy-btn asy-btn-red asy-nav-cta" href={siteConfig.registrationUrl}>Register</a>
    : <PageLink className="asy-btn asy-btn-red asy-nav-cta" to={COMIC_EVENTS}>Enter the asylum</PageLink>;

  return <header className="asy-nav">
    <div className="asy-nav-inner">
      <PageLink className="asy-wordmark" to={COMIC_HOME} aria-label={`Arkham, ${siteConfig.festivalName} comic edition home`}>
        <JesterCard size={26} />
        <span>ARKHAM<small>{siteConfig.festivalName}</small></span>
      </PageLink>
      <p className="asy-nav-status" aria-hidden="true"><span className="asy-led" /> Facility online <span className="asy-nav-restricted">Restricted</span></p>
      <button type="button" className="asy-icon-btn asy-nav-toggle" aria-expanded={open} aria-controls="asy-nav-links" onClick={() => setOpen(v => !v)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span className="asy-sr">{open ? "Close menu" : "Open menu"}</span>
      </button>
      <nav id="asy-nav-links" className={`asy-nav-links${open ? " is-open" : ""}`} aria-label="Arkham edition">
        <ul>
          {sections.map(s => <li key={s.id}>
            <NavLink {...s} route={route} active={route.view === "home" && active === s.id} onPick={() => setOpen(false)} />
          </li>)}
        </ul>
        {cta}
      </nav>
    </div>
  </header>;
}

/** A slim closing strip: the ENVI 9 logo, the sign-off, playing-card links with thumbnails, the address and the
 *  credits. Apart from the ENVI 9 logo, images are small copies in public/envi9/footer made from
 *  public/envi9/images/characters; no inline artwork. */
export function AsylumFooter({ route }: { route: ComicRoute }) {
  const label = (id: string) => sections.find(s => s.id === id)?.label;
  const home = (id: string, className: string, children: ReactNode) => route.view === "home"
    ? <a className={className} href={`#${id}`}>{children}</a>
    : <PageLink className={className} to={homeSection(id)}>{children}</PageLink>;
  const card = (img: string, suit: string, text: ReactNode) => <>
    <img className="cbf-thumb" src={img} alt="" width="96" height="96" loading="lazy" decoding="async" />
    <span className="cbf-pip" aria-hidden="true">{suit}</span>{text}
  </>;
  return <footer className="cbf">
    <div className="cbf-row">
      <p className="cbf-brand">
        <span className="cbf-logo"><img src="/images/brand/Logo-intro.webp" alt="ENVI 9 logo" width="520" height="520" loading="lazy" decoding="async" /></span>
        <span><strong>ARKHAM</strong><small>{siteConfig.festivalName}</small></span>
        <span className="cbf-bubble">The asylum never sleeps.</span>
      </p>
      <nav aria-label="Footer">
        <ul className="cbf-deck">
          <li>{home("asy-archive", "cbf-card", card("/images/footer/archive.webp", "♠", label("asy-archive")))}</li>
          <li><PageLink className="cbf-card cbf-red" to={COMIC_EVENTS}>{card("/images/footer/events.webp", "♥", "All events")}</PageLink></li>
          <li>{home("asy-sponsors", "cbf-card", card("/images/footer/sponsors.webp", "♣", label("asy-sponsors")))}</li>
          <li>{home("asy-contact", "cbf-card cbf-red", card("/images/footer/contact.webp", "♦", label("asy-contact")))}</li>
          <li><a className="cbf-card cbf-joker" href="/">{card("/images/footer/main.webp", "★", "Main ENVI 9 site")}</a></li>
        </ul>
      </nav>
      {socialLinks.length > 0 && <ul className="cbf-social">
        {socialLinks.map(link => <li key={link.href}><a href={link.href} rel="noopener noreferrer" target="_blank">{link.label}<span className="asy-sr"> (opens in a new tab)</span></a></li>)}
      </ul>}
    </div>
    <div className="cbf-credits">
      <address>{siteConfig.departmentName}, {siteConfig.collegeName}, {siteConfig.campus}, {siteConfig.city}, {siteConfig.state}</address>
      <p>© {new Date().getFullYear()} {siteConfig.departmentName}, {siteConfig.collegeName}</p>
      <p className="cbf-status">Facility status: active // end of transmission</p>
      <p className="cbf-note">Design study. Values marked “pending” await organizer confirmation.</p>
    </div>
    <div className="cbf-cast">
      {crew.length > 0 && <CrewCards />}
    </div>
  </footer>;
}
