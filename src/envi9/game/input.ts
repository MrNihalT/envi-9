import * as THREE from "three";
import { AIM, order, type Weapon } from "./config";
import type { Game } from "./state";

/** Everything the player can do. The engine supplies these; they run only at the start of a simulation step. */
export type Actions = {
  aim(x: number, y: number): void;
  press(): void;
  release(): void;
  /** A finger touching the street, and lifting again (`tap`: quickly and without dragging). */
  touch(): void;
  lift(tap: boolean): void;
  weapon(next: Weapon): void;
  nextWeapon(): void;
  reload(): void;
  cover(value?: boolean): void;
  holdCover(down: boolean): void;
  move(direction: number, fast?: boolean): void;
  step(direction: number): void;
  arrowUp(direction: number, quick: boolean): void;
  letGo(direction: number): void;
  releasePeek(): void;
  /** Real time the device could not keep up with; slow motion still has to pay for it. */
  skip(ms: number): void;
};
type Command = { [K in keyof Actions]: [K, ...Parameters<Actions[K]>] }[keyof Actions];
/** A command and the step it was applied at: a seed and a list of these replay a whole round. */
export type LogEntry = [step: number, ...command: Command];

/**
 * Turns pointer and keyboard events into commands. They wait in a queue and are applied, in order, where one
 * simulation step ends and the next begins, so the outcome doesn't depend on when in a frame they arrived.
 */
export function createInput(g: Game, canvas: HTMLCanvasElement, actions: Actions, reticle: () => void, record: boolean) {
  let queue: Command[] = [],
    log: LogEntry[] = [];
  const push = <K extends keyof Actions>(name: K, ...args: Parameters<Actions[K]>) => {
    // Only the latest aim of several in a row matters.
    if (name === "aim" && queue[queue.length - 1]?.[0] === "aim") queue.pop();
    queue.push([name, ...args] as unknown as Command);
  };
  const apply = ([name, ...args]: Command) => (actions[name] as (...args: unknown[]) => void)(...args);
  /** Applies everything waiting. Between two steps this is the same as letting the next step do it. */
  const flush = () => {
    if (!queue.length) return;
    const waiting = queue;
    queue = [];
    for (const command of waiting) {
      if (record) log.push([g.steps, ...command] as LogEntry);
      apply(command);
    }
  };

  /** Where the reticle is drawn (0-1): moves with the event, while the simulation's own aim follows at the next step. */
  const aim = { x: g.aim.x, y: g.aim.y };
  const setAim = (x: number, y: number) => {
    aim.x = THREE.MathUtils.clamp(x, AIM.x[0], AIM.x[1]);
    aim.y = THREE.MathUtils.clamp(y, AIM.y[0], AIM.y[1]);
    push("aim", aim.x, aim.y);
    reticle();
  };
  const fromEvent = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  };
  /**
   * Touch: a tap aims and fires at that spot (with a little reach). A drag moves the reticle relative to where
   * it was, like a trackpad, so the finger never hides the target. With the Long Laugh, touching the street scopes
   * (slow motion); dragging steers the scope, and lifting the finger fires.
   */
  const touch = { id: -1, x: 0, y: 0, at: 0, moved: false, aimX: 0, aimY: 0 };
  const onPointerMove = (event: PointerEvent) => {
    if (g.phase !== "playing") return;
    if (event.pointerType === "touch") {
      if (event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x,
        dy = event.clientY - touch.y;
      if (!touch.moved && Math.hypot(dx, dy) > 10) touch.moved = true;
      if (touch.moved) setAim(touch.aimX + (dx / g.size.w) * AIM.dragGain, touch.aimY + (dy / g.size.h) * AIM.dragGain);
      return;
    }
    const p = fromEvent(event);
    setAim(p.x, p.y);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (g.phase !== "playing") return;
    if (event.pointerType === "touch") {
      event.preventDefault();
      if (touch.id !== -1) return; // ignore a second finger on the street
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* not capturable */
      }
      Object.assign(touch, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        at: performance.now(),
        moved: false,
        aimX: aim.x,
        aimY: aim.y,
      });
      push("touch");
      return;
    }
    if (event.button !== 0 && event.button !== 2) return;
    const p = fromEvent(event);
    setAim(p.x, p.y);
    if (event.button === 2) push("nextWeapon");
    else push("press");
  };
  /** A mouse release anywhere (even over the HUD) lets a scoped shot go. */
  const onMouseUp = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && event.button === 0) push("release");
  };
  const endTouch = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || event.pointerId !== touch.id) return;
    const tap = event.type === "pointerup" && !touch.moved && performance.now() - touch.at < 300 && g.phase === "playing";
    if (tap) {
      const p = fromEvent(event);
      setAim(p.x, p.y);
    }
    push("lift", tap);
    touch.id = -1;
  };
  const direction = (key: string) => (key === "a" ? -1 : key === "d" ? 1 : 0);
  const release = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (direction(key)) push("letGo", direction(key));
    else if (key === "c") push("holdCover", false);
    else if (key === "f" || key === "enter") push("release");
  };
  const GAME_KEY = /^(arrow(left|right|up|down)|enter|[ acdefqrsw1-5])$/;
  const onKey = (event: KeyboardEvent) => {
    // Ctrl, Alt and Meta combinations are the browser's (close tab, reload, switch tab).
    if (g.phase !== "playing" || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && event.target.closest("button") && [" ", "Enter"].includes(event.key)) return;
    const key = event.key.toLowerCase();
    if (!GAME_KEY.test(key)) return;
    // Kept from the browser during the run between streets too, when they do nothing.
    event.preventDefault();
    if (!g.active || (event.repeat && !key.startsWith("arrow"))) return;
    const step = event.shiftKey ? 0.01 : 0.035;
    if (key === "arrowleft") setAim(aim.x - step, aim.y);
    else if (key === "arrowright") setAim(aim.x + step, aim.y);
    else if (key === "arrowup") setAim(aim.x, aim.y - step);
    else if (key === "arrowdown") setAim(aim.x, aim.y + step);
    else if (key === "f" || key === "enter") push("press");
    else if (key === " " || key === "e") push("cover");
    else if (key === "c") push("holdCover", true);
    else if (key === "q") push("nextWeapon");
    else if (key === "r") push("reload");
    else if (direction(key)) {
      if (event.shiftKey) push("move", direction(key), true);
      else push("step", direction(key));
    } else if (key === "w" || key === "s") push("move", key === "w" ? 1 : -1, true);
    else push("weapon", order[Number(key) - 1]);
  };
  const onContextMenu = (event: Event) => event.preventDefault();
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("contextmenu", onContextMenu);
  canvas.addEventListener("pointerup", endTouch);
  canvas.addEventListener("pointercancel", endTouch);
  canvas.addEventListener("lostpointercapture", endTouch);
  window.addEventListener("pointerup", onMouseUp);
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", release);
  return {
    aim,
    push,
    apply,
    flush,
    setAim,
    /** The commands applied since the round began (development only). */
    log: () => log,
    /** Drops whatever is waiting: the game paused. */
    clear() {
      queue = [];
      touch.id = -1;
    },
    /** A new round begins. */
    reset() {
      queue = [];
      log = [];
      aim.x = g.aim.x;
      aim.y = g.aim.y;
    },
    dispose() {
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("pointerup", endTouch);
      canvas.removeEventListener("pointercancel", endTouch);
      canvas.removeEventListener("lostpointercapture", endTouch);
      window.removeEventListener("pointerup", onMouseUp);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", release);
    },
  };
}
