/** Standard-mapping gamepads. Buttons report once per press; sticks report their current position. */
export type PadAction = "use" | "gadget" | "swap" | "light" | "map" | "pause" | "crouch" | "harley";
export type PadFrame = { forward: number; strafe: number; lookX: number; lookY: number; sprint: boolean; lean: number; pressed: PadAction[] };

const BUTTONS: [number, PadAction][] = [
  [0, "use"], [2, "gadget"], [7, "gadget"], [3, "swap"], [11, "light"], [8, "map"], [9, "pause"], [1, "crouch"], [12, "harley"],
];
/** Removes the dead zone and rescales, so slow movement stays available. */
export function stick(x: number, y: number, dead = .16) {
  const size = Math.hypot(x, y);
  if (size <= dead) return { x: 0, y: 0 };
  const scaled = Math.min(1, (size - dead) / (.96 - dead));
  return { x: x / size * scaled, y: y / size * scaled };
}
export function createPadReader() {
  let held = new Set<number>();
  return (pad: Pick<Gamepad, "axes" | "buttons">): PadFrame => {
    const move = stick(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
    const look = stick(pad.axes[2] ?? 0, pad.axes[3] ?? 0, .12);
    const now = new Set<number>();
    pad.buttons.forEach((button, i) => { if (button.pressed || button.value > .5) now.add(i); });
    const pressed = BUTTONS.filter(([i]) => now.has(i) && !held.has(i)).map(([, action]) => action);
    held = now;
    return {
      forward: move.y ? -move.y : 0, strafe: move.x, sprint: now.has(10) || now.has(6),
      lean: Number(now.has(5) || now.has(15)) - Number(now.has(4) || now.has(14)),
      // A squared response keeps small corrections precise.
      lookX: look.x * Math.abs(look.x), lookY: look.y * Math.abs(look.y), pressed,
    };
  };
}
