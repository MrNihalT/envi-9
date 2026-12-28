import { createPadReader } from "./gamepad";
import type { Settings } from "./settings";
import type { Input } from "./model";

export type ControlTarget = {
  move(input: Input): void;
  turn(x: number, y: number): void;
  aim(dx: number, dy: number, touch?: boolean): void;
  use(): void; fire(): void; swap(): void; flashlight(): void; command(): void;
  pause(): void; resume(): void; skipCapture(): void;
};
export type ControlState = "playing" | "paused" | "capture" | "over";
type Hooks = {
  game(): ControlTarget | null;
  state(): ControlState;
  settings(): Settings;
  toggleMap(): void;
  /** Zooms the open map: 1 in, -1 out, 0 back to the player. */
  zoomMap?(way: number): void;
  onLock(locked: boolean): void;
  onSprint(on: boolean): void;
  onCrouch(on: boolean): void;
};
const HELD = new Set(["w", "a", "s", "d", "shift", "z", "x", "arrowleft", "arrowright", "arrowup", "arrowdown"]);
const KEY_TURN = 1.85, KEY_TILT = 1.18, PAD_TURN = 3.3, PAD_TILT = 2.1;
/** Past this much forward stick the Joker sprints; it stays on until the stick eases back a little. */
export const STICK_SPRINT = { on: .97, off: .8 };

/**
 * One owner for keyboard, captured mouse, touch stick and gamepad. Game keys are read from the window, so they
 * work wherever focus is: a clicked or unavailable on-screen button never takes the keyboard away.
 */
export function createControls(canvas: HTMLCanvasElement, hooks: Hooks) {
  const keys = new Set<string>();
  const thumb = { x: 0, y: 0, run: false };
  const pad = { forward: 0, strafe: 0, lookX: 0, lookY: 0, sprint: false, lean: 0 };
  const readPad = createPadReader();
  let toggled = false, crouched = false, side = 0, locked = false, unlockedAt = -1e4, frame = 0;

  function apply() {
    const game = hooks.game();
    if (!game || hooks.state() !== "playing") return;
    const axis = (value: number) => Math.max(-1, Math.min(1, value));
    const held = (key: string) => Number(keys.has(key));
    const invert = hooks.settings().invert ? -1 : 1;
    const sprint = toggled || thumb.run || pad.sprint || keys.has("shift");
    // Starting to sprint stands him up again, so the two never fight.
    if (sprint && crouched) { crouched = false; hooks.onCrouch(false); }
    game.move({
      forward: axis(thumb.y + pad.forward + held("w") - held("s")),
      strafe: axis(thumb.x + pad.strafe + held("d") - held("a")),
      sprint, crouch: crouched, lean: axis(side + pad.lean + held("x") - held("z")),
    });
    game.turn((held("arrowleft") - held("arrowright")) * KEY_TURN - pad.lookX * PAD_TURN,
      ((held("arrowup") - held("arrowdown")) * KEY_TILT - pad.lookY * PAD_TILT) * invert);
  }
  function release() {
    keys.clear();
    thumb.x = thumb.y = 0; thumb.run = false;
    pad.forward = pad.strafe = pad.lookX = pad.lookY = 0; pad.sprint = false; pad.lean = 0; side = 0;
    if (toggled) { toggled = false; hooks.onSprint(false); }
    const game = hooks.game();
    game?.move({ forward: 0, strafe: 0, sprint: false, crouch: crouched });
    game?.turn(0, 0);
  }
  function setSprint(on: boolean) {
    if (toggled === on) return;
    toggled = on;
    if (on) setCrouch(false);
    hooks.onSprint(on);
    apply();
  }
  function setCrouch(on: boolean) {
    if (crouched === on) return;
    crouched = on;
    hooks.onCrouch(on);
    if (on) { keys.delete("shift"); if (toggled) { toggled = false; hooks.onSprint(false); } }
    apply();
  }
  function pauseKey() {
    const game = hooks.game(), state = hooks.state();
    if (state === "capture") game?.skipCapture();
    else if (state === "playing") game?.pause();
    else if (state === "paused") game?.resume();
  }
  function capture() {
    if (locked) return;
    // Refused capture is fine: dragging and the arrow keys still look around.
    try { void Promise.resolve(canvas.requestPointerLock?.()).catch(() => undefined); } catch { /* As above. */ }
  }
  function uncapture() {
    if (document.pointerLockElement === canvas) document.exitPointerLock?.();
  }

  function keyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (key === "escape" || key === "p") {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      // Esc also releases a captured mouse, which has already paused the game.
      if (event.repeat || key === "escape" && performance.now() - unlockedAt < 350) return;
      pauseKey();
      return;
    }
    if (hooks.state() !== "playing" || event.altKey || event.metaKey || event.ctrlKey) return;
    if (HELD.has(key)) { event.preventDefault(); keys.add(key); apply(); return; }
    if (key === "=" || key === "+" || key === "-" || key === "0") { hooks.zoomMap?.(key === "-" ? -1 : key === "0" ? 0 : 1); return; }
    if (event.repeat) return;
    const game = hooks.game();
    if (key === "e") game?.use();
    if (key === "q") game?.fire();
    if (key === "r") game?.swap();
    if (key === "f") game?.flashlight();
    if (key === "g") game?.command();
    if (key === "c") setCrouch(!crouched);
    if (key === "m") hooks.toggleMap();
  }
  function keyUp(event: KeyboardEvent) {
    if (keys.delete(event.key.toLowerCase())) apply();
  }
  function lockChange() {
    const next = document.pointerLockElement === canvas;
    if (next === locked) return;
    locked = next;
    hooks.onLock(locked);
    if (!locked && hooks.state() === "playing") { unlockedAt = performance.now(); hooks.game()?.pause(); }
  }
  function mouse(event: MouseEvent) {
    if (locked) hooks.game()?.aim(event.movementX, event.movementY);
  }
  function poll() {
    frame = 0;
    const found = [...navigator.getGamepads()].find(item => item?.connected && item.mapping === "standard");
    if (!found) return;
    const next = readPad(found);
    Object.assign(pad, { forward: next.forward, strafe: next.strafe, lookX: next.lookX, lookY: next.lookY, sprint: next.sprint, lean: next.lean });
    for (const action of next.pressed) {
      const game = hooks.game();
      if (action === "pause") pauseKey();
      else if (hooks.state() === "paused" && action === "use") game?.resume();
      else if (hooks.state() !== "playing") continue;
      else if (action === "use") game?.use();
      else if (action === "gadget") game?.fire();
      else if (action === "swap") game?.swap();
      else if (action === "crouch") setCrouch(!crouched);
      else if (action === "harley") game?.command();
      else if (action === "light") game?.flashlight();
      else hooks.toggleMap();
    }
    apply();
    frame = requestAnimationFrame(poll);
  }
  function padFound() { if (!frame) frame = requestAnimationFrame(poll); }

  window.addEventListener("keydown", keyDown);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("gamepadconnected", padFound);
  document.addEventListener("pointerlockchange", lockChange);
  document.addEventListener("mousemove", mouse);
  if (navigator.getGamepads?.().some(Boolean)) padFound();
  return {
    capture, release, setSprint, setCrouch,
    isLocked: () => locked,
    toggleSprint() { setSprint(!toggled); },
    toggleCrouch() { setCrouch(!crouched); },
    /** Held by the on-screen lean button: -1 left, 1 right, 0 let go. */
    lean(next: number) { side = next; apply(); },
    /** Stick position in -1..1, with up as positive y. */
    thumb(x: number, y: number) {
      thumb.x = x; thumb.y = y;
      thumb.run = y >= (thumb.run ? STICK_SPRINT.off : STICK_SPRINT.on);
      apply();
      return thumb.run;
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("gamepadconnected", padFound);
      document.removeEventListener("pointerlockchange", lockChange);
      document.removeEventListener("mousemove", mouse);
      uncapture();
    },
    uncapture,
  };
}
export type Controls = ReturnType<typeof createControls>;
