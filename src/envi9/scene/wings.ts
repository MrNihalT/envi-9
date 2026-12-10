/**
 * Asylum floor plan, shared by the wing selector UI and the 3D builder. This module has no three.js
 * import, so the page bundle can read labels without loading the lazy scene chunk.
 *
 * World axes: +x east, -z north (deeper into the building), y up, 1 unit ≈ 1 m.
 * The event hall runs north from the front doors (z ≈ -20) to its end wall (z = -94), with
 * walls at x = ±8.7. The two remaining doorways open near the end of the hall:
 *
 *                   z=-78 ┌──────────────┐               ╭──────╮ annex
 *      RECORDS ARCHIVE    │  stacks      ├──┐  ┌──┬──────╯ ROTUNDA ╰─╮ alcove
 *      x -36..-14         │  ═══ table   │  │  │  │    ( dais )     │
 *                         └──────────────┘  door z=-89 └───╲________╱
 *                                           │EVENT│        center (28, -89), r 9.5
 *                                           │HALL │
 *                                           └front┘
 */
export type WingId = "hall" | "archive" | "rotunda";

export type WingInfo = {
  id: WingId;
  label: string;
  /** One line shown in the navigation while the camera is in this wing. */
  caption: string;
};

export const WINGS: readonly WingInfo[] = [
  { id: "hall", label: "Event hall", caption: "The event files line the hall." },
  { id: "archive", label: "Archive", caption: "Case records, floor to ceiling." },
  { id: "rotunda", label: "Sponsors", caption: "Scroll to turn around the sponsors' rotunda." },
];

/** Hall doorway z positions. Each wing is entered through the hall wall at one of these. */
export const DOOR_NORTH_Z = -89;
/** Doorway size in the hall walls. */
export const HALL_DOOR = { width: 4.4, height: 6.6 };
