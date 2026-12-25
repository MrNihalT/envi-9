/**
 * Motion's animation features (including layout animations for the schedule tabs and comic pages), loaded as their own
 * chunk after the page script. Components render `m.*` elements inside <LazyMotion> in App.tsx; they show their
 * initial state at once and start animating when this arrives, which keeps the features out of the first download.
 */
export { domMax as default } from "motion/react";
