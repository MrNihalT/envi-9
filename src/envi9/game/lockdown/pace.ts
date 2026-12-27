/**
 * Chooses the drawing resolution from how long frames really take. Lowering reacts within a second; raising needs a
 * long steady spell, and waits longer each time a raise had to be undone, so it never swings back and forth.
 */
export const PACE = { levels: [1, .88, .78, .7], slow: 24, smooth: 18.5, lowerAfter: 1, raiseAfter: 5, longestWait: 80 } as const;
export function createPace() {
  let level = 0, slow = 0, smooth = 0, wait: number = PACE.raiseAfter, sinceRaise = Infinity;
  return {
    get scale() { return PACE.levels[level]; },
    get lowest() { return level === PACE.levels.length - 1; },
    /** Takes one frame time in milliseconds and says whether the resolution changed. */
    frame(ms: number) {
      // A long gap is a hidden tab or a breakpoint, not a slow graphics card.
      if (ms <= 0 || ms > 250) return false;
      const seconds = ms / 1000;
      sinceRaise += seconds;
      if (ms > PACE.slow) { slow += seconds; smooth = Math.max(0, smooth - seconds * 4); }
      else { slow = Math.max(0, slow - seconds * 1.5); smooth = ms < PACE.smooth ? smooth + seconds : Math.max(0, smooth - seconds); }
      if (slow > PACE.lowerAfter && level < PACE.levels.length - 1) {
        if (sinceRaise < 12) wait = Math.min(PACE.longestWait, wait * 2.5);
        level++; slow = 0; smooth = 0;
        return true;
      }
      if (smooth > wait && level > 0) {
        level--; slow = 0; smooth = 0; sinceRaise = 0;
        return true;
      }
      return false;
    },
  };
}
