import "@fontsource/bangers/latin-400.css";
import "./explore-fest.css";

/**
 * The way back from the side pages (the certificate check, Mad Shot) to the festival itself.
 * A yellow ticket that pops in once; a real link, so it opens in a new tab or copies like any other.
 */
export function ExploreFestLink({ className }: { className?: string }) {
  return (
    <a className={className ? `xf ${className}` : "xf"} href="/">
      <span className="xf-label">Explore ENVI 9 Fest</span>
      <span className="xf-go" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" focusable="false">
          <path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}
