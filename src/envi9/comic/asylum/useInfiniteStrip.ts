import { useCallback, useEffect, useRef, useState } from "react";

/** Drift speed in pixels per second. */
const SPEED = 42;
/** Pause after a drag, wheel, step or selection before the drift resumes. */
const RESUME_MS = 3000;
/** Glide duration for steps and centring. */
const GLIDE_MS = 480;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Endless line-up driven by one number, `offset`, and rendered with a single translateX on the track.
 *
 * Markup: `stripRef` is a clipped window; `trackRef` holds `copies` identical lists. List 0 is a decorative copy,
 * list 1 is the real (accessible) list, the rest are decorative copies. The loop period is measured as the
 * distance between the starts of list 0 and list 1, so wrapping by it is seamless by construction: the last card
 * is always followed by the first card at the normal gap.
 *
 * Rendering: translateX(-(period + offset mod period)), so the window always shows list 1 onward. While a card
 * has keyboard focus the offset is shown unwrapped, which keeps the focused real card (not a copy) on screen.
 * There is no native scrolling, so no scroll limits, snap or browser scroll-into-view can move or stop the strip.
 */
export function useInfiniteStrip(count: number, paused: boolean) {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(4);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const live = useRef({
    offset: 0, period: 0, step: 0, view: 0, velocity: 0, holdUntil: 0,
    hover: false, focusCard: false, visible: false, held: false, paused,
    tween: null as null | { from: number; to: number; start: number },
  });
  live.current.paused = paused;

  // Measure the loop period, the card step and how many copies cover the window.
  useEffect(() => {
    const strip = stripRef.current, track = trackRef.current;
    if (!strip || !track) return;
    const measure = () => {
      const lists = track.children;
      if (lists.length < 2) return;
      const a = lists[0] as HTMLElement, b = lists[1] as HTMLElement;
      const period = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
      if (period <= 0) return;
      const cards = b.querySelectorAll("li");
      const s = live.current;
      if (s.period) s.offset *= period / s.period;
      s.period = period;
      s.step = cards.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : period;
      s.view = strip.clientWidth;
      // One copy before the real list, the real list, then enough copies to fill the window past any offset.
      setCopies(3 + Math.ceil(s.view / period));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    observer.observe(track);
    return () => observer.disconnect();
  }, [count]);

  // The single animation loop: drift, glides, fling momentum, rendering and the counter.
  useEffect(() => {
    const strip = stripRef.current, track = trackRef.current;
    if (!strip || !track) return;
    const s = live.current;
    let frame = 0, last = performance.now(), shown = NaN;
    const tick = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      if (s.tween) {
        const t = Math.min(1, (now - s.tween.start) / GLIDE_MS);
        s.offset = s.tween.from + (s.tween.to - s.tween.from) * (1 - Math.pow(1 - t, 3));
        if (t === 1) s.tween = null;
      } else if (s.held) {
        // The finger or mouse moves the strip directly while it is held; momentum starts on release.
      } else if (Math.abs(s.velocity) > 5) {
        s.offset += s.velocity * dt;
        s.velocity *= Math.exp(-4 * dt);
      } else if (!s.paused && !s.hover && !s.focusCard && s.visible && now > s.holdUntil && !reduced()) {
        s.offset += SPEED * dt;
      }
      if (s.period) {
        const x = s.period + (s.focusCard ? s.offset : mod(s.offset, s.period));
        if (x !== shown) { track.style.transform = `translate3d(${-x}px,0,0)`; shown = x; }
        if (s.step) setIndex(Math.min(count - 1, Math.floor(mod(s.offset + s.view / 2, s.period) / s.step)));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // The window is clipped, but browsers still scroll clipped boxes to reveal focused elements; undo that.
    const noScroll = () => { if (strip.scrollLeft) strip.scrollLeft = 0; };
    const visibility = new IntersectionObserver(([entry]) => { s.visible = entry.isIntersecting; });
    visibility.observe(strip);
    strip.addEventListener("scroll", noScroll);
    return () => { cancelAnimationFrame(frame); visibility.disconnect(); strip.removeEventListener("scroll", noScroll); };
  }, [count]);

  /** Glide the offset to a target (instantly under reduced motion) and hold the drift. */
  const glide = useCallback((to: number) => {
    const s = live.current;
    s.velocity = 0;
    s.holdUntil = performance.now() + RESUME_MS;
    if (reduced()) { s.tween = null; s.offset = to; return; }
    s.tween = { from: s.offset, to, start: performance.now() };
  }, []);

  /** One card forward or back; quick repeat presses add up. */
  const step = useCallback((direction: 1 | -1) => {
    const s = live.current;
    glide((s.tween ? s.tween.to : s.offset) + direction * s.step);
  }, [glide]);

  /**
   * Centre a card. `exact` (keyboard focus) targets that very element; otherwise the shortest way to any copy of
   * it is used, which looks identical.
   */
  const centre = useCallback((card: HTMLElement, exact = false) => {
    const track = trackRef.current, s = live.current;
    if (!track || !s.period) return;
    const box = card.getBoundingClientRect(), origin = track.getBoundingClientRect();
    const target = box.left - origin.left + box.width / 2 - s.view / 2 - s.period;
    if (exact) { s.offset = mod(s.offset, s.period); glide(target); return; }
    let delta = mod(target - s.offset, s.period);
    if (delta > s.period / 2) delta -= s.period;
    glide(s.offset + delta);
  }, [glide]);

  // Pointer drag (mouse, touch, pen) with fling, horizontal wheel, hover pause, keyboard steps and focus.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const s = live.current;
    let drag: null | { id: number; x: number; y: number; t: number; moved: boolean } = null;
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") s.hover = true; };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse") s.hover = false; };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        // A mostly vertical touch movement is a page scroll, not a drag.
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
        drag.moved = true;
        s.held = true;
        strip.setPointerCapture(e.pointerId);
        setDragging(true);
      }
      const now = performance.now(), dt = Math.max(1, now - drag.t) / 1000;
      s.tween = null;
      s.offset -= dx;
      s.velocity = -dx / dt;
      s.holdUntil = now + RESUME_MS;
      drag.x = e.clientX;
      drag.t = now;
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      s.held = false;
      if (drag.moved) {
        if (performance.now() - drag.t > 80 || reduced()) s.velocity = 0;
        s.velocity = Math.max(-2500, Math.min(2500, s.velocity));
        s.holdUntil = performance.now() + RESUME_MS;
        // The click that ends a drag must not select a card or open a link.
        const swallow = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
        strip.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => strip.removeEventListener("click", swallow, { capture: true }), 0);
        setDragging(false);
      } else s.velocity = 0;
      drag = null;
    };
    const wheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      s.tween = null;
      s.velocity = 0;
      s.offset += dx;
      s.holdUntil = performance.now() + RESUME_MS;
    };
    const key = (e: KeyboardEvent) => {
      if (e.target !== strip || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    // Keyboard focus on a card stops the drift and brings that exact card to the centre. Mouse or touch focus
    // does not move anything, so the click lands where it was aimed.
    const focusIn = (e: FocusEvent) => {
      const target = e.target as Element, card = target.closest<HTMLElement>("li");
      if (!card || !target.matches(":focus-visible")) return;
      s.focusCard = true;
      centre(card, true);
    };
    const focusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Element | null;
      if (next && strip.contains(next) && next.closest("li")) return;
      if (s.focusCard) { s.focusCard = false; s.holdUntil = performance.now() + RESUME_MS; }
    };
    strip.addEventListener("pointerenter", enter);
    strip.addEventListener("pointerleave", leave);
    strip.addEventListener("pointerdown", down);
    strip.addEventListener("pointermove", move);
    strip.addEventListener("pointerup", up);
    strip.addEventListener("pointercancel", up);
    strip.addEventListener("wheel", wheel, { passive: false });
    strip.addEventListener("keydown", key);
    strip.addEventListener("focusin", focusIn);
    strip.addEventListener("focusout", focusOut);
    return () => {
      strip.removeEventListener("pointerenter", enter);
      strip.removeEventListener("pointerleave", leave);
      strip.removeEventListener("pointerdown", down);
      strip.removeEventListener("pointermove", move);
      strip.removeEventListener("pointerup", up);
      strip.removeEventListener("pointercancel", up);
      strip.removeEventListener("wheel", wheel);
      strip.removeEventListener("keydown", key);
      strip.removeEventListener("focusin", focusIn);
      strip.removeEventListener("focusout", focusOut);
    };
  }, [centre, step]);

  return { stripRef, trackRef, copies, index, dragging, step, centre };
}
