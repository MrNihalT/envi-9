/**
 * Whether the Archive room's picture house is showing (visitor in the room, tab visible). Kept free of
 * Three.js so the main bundle's sound hook can follow it while the 3D scene loads lazily.
 */
export const ARCHIVE_CINEMA_EVENT = "envi9-archive-cinema";

let running = false;

export const archiveCinemaRunning = () => running;

export function setArchiveCinemaRunning(value: boolean) {
  if (value === running) return;
  running = value;
  window.dispatchEvent(new CustomEvent(ARCHIVE_CINEMA_EVENT, { detail: { running } }));
}
