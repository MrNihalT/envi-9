/**
 * One slow clock for everything that drifts by itself (mist, dust, embers). The scene draws on demand, so this is the
 * only thing that asks for frames while the visitor stands still, and it stops asking soon after they stop moving.
 */
const REST_AFTER = 15, STEP = 1 / 30;

export function createAmbientClock(mobile: boolean) {
  /** Seconds of drift so far. Shared by every effect's shader. */
  const time = { value: 0 };
  let speed = 0, lastTime = -1, lastInput = -Infinity, pending = true;
  const wake = () => { pending = true; };
  const inputs = ["scroll", "pointermove", "pointerdown", "wheel", "keydown", "touchmove"] as const;
  inputs.forEach(name => window.addEventListener(name, wake, { passive: true }));
  const introDone = () => document.documentElement.dataset.envi9IntroDone === "true";
  const advance = (now: number) => {
    // A pause (hidden tab, scrolled away) must not become one long jump.
    const passed = lastTime < 0 ? STEP : now - lastTime, step = Math.min(passed, .05);
    lastTime = now;
    if (pending) { pending = false; lastInput = now; }
    const goal = now - lastInput < REST_AFTER ? 1 : 0;
    speed += (goal - speed) * (1 - Math.exp(-Math.min(passed, .3) * 1.6));
    if (!goal && speed < .01) speed = 0;
    time.value += step * speed;
    return speed > 0;
  };
  return {
    time,
    wake,
    /** Desktop, from the page's ticker: true when the drift moved and the scene needs a new frame. */
    tick(now: number, inView: boolean) {
      if (mobile || !inView || !introDone()) { lastTime = -1; return false; }
      if (!pending && !speed) return false;
      if (lastTime >= 0 && now - lastTime < STEP - .006) return false;
      return advance(now);
    },
    /** Phones, from inside a frame that is being drawn anyway: moves the drift without asking for more frames. */
    drawn(now: number) {
      if (mobile && introDone()) advance(now);
    },
    dispose() { inputs.forEach(name => window.removeEventListener(name, wake)); },
  };
}
export type AmbientClock = ReturnType<typeof createAmbientClock>;
