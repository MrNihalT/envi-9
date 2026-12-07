import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";

export const archiveIndex = (index: number, count: number) => ((index % count) + count) % count;

type Drag = {
  id: number;
  x: number;
  y: number;
  origin: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  active: boolean;
};

export function useArchiveCarousel(count: number, reducedMotion: boolean) {
  const stageRef = useRef<HTMLDivElement>(null);
  const geometry = useRef<{ cards: HTMLElement[]; width: number; curve: number; gestureStep: number }>();
  const position = useMotionValue(0);
  const target = useRef(0);
  const tween = useRef<ReturnType<typeof animate>>();
  const wheelTimer = useRef<number>();
  const wheelStart = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const [dragging, setDragging] = useState(false);

  const paint = useCallback((value: number) => {
    const scene = geometry.current;
    if (!scene) return;

    scene.cards.forEach((card, index) => {
      // Wrap the signed distance so the same cards can cross either end of the arc.
      const offset = archiveIndex(index - value + count / 2, count) - count / 2;
      const distance = Math.abs(offset);
      card.style.visibility = distance > 3.05 ? "hidden" : "visible";
      if (distance > 3.05) return;

      const angle = offset * .49;
      const x = scene.width * 1.47 * Math.sin(angle);
      const y = scene.curve * (1 - Math.cos(angle));
      const normalizedDistance = Math.min(distance, 1);
      const focus = 1 - normalizedDistance * normalizedDistance * (3 - 2 * normalizedDistance);
      const scale = .49 + focus * .51 - .055 * Math.max(distance - 1, 0);
      const tilt = Math.max(-17, Math.min(17, offset * 8));
      card.style.transform = `translate3d(${x}px, ${y}px, 0) translateX(-50%) rotate(${tilt}deg) scale(${scale})`;
      card.style.opacity = String(Math.max(0, Math.min(1 - distance * .2, (3.05 - distance) * 2)));
      card.style.zIndex = String(400 - Math.round(distance * 100));
    });
  }, [count]);

  useMotionValueEvent(position, "change", paint);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cards = Array.from(stage.querySelectorAll<HTMLElement>(".archive-wheel-card"));
    if (!cards[0]) return;

    const measure = () => {
      const width = cards[0].offsetWidth;
      geometry.current = { cards, width, curve: Math.min(455, stage.clientWidth * .55), gestureStep: Math.min(385, width * .64) };
      paint(position.get());
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    return () => resize.disconnect();
  }, [paint, position]);

  const moveTo = useCallback((next: number) => {
    window.clearTimeout(wheelTimer.current);
    wheelStart.current = null;
    tween.current?.stop();
    target.current = next;

    const finish = () => {
      const index = archiveIndex(next, count);
      target.current = index;
      position.set(index);
      setActiveIndex(index);
      setMoving(false);
    };

    const distance = Math.abs(next - position.get());
    if (reducedMotion || distance < .005) {
      finish();
      return;
    }

    setMoving(true);
    tween.current = animate(position, next, {
      duration: Math.min(.76, .36 + distance * .24),
      ease: [.22, .79, .23, 1],
      onComplete: finish,
    });
  }, [count, position, reducedMotion]);

  const step = useCallback((direction: number) => moveTo(Math.round(target.current) + direction), [moveTo]);

  const center = (index: number) => {
    const current = Math.round(position.get());
    const distance = archiveIndex(index - current + count / 2, count) - count / 2;
    moveTo(current + distance);
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      const delta = event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (event.ctrlKey || drag.current?.active || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY)) || Math.abs(delta) < 1) return;
      event.preventDefault();
      window.clearTimeout(wheelTimer.current);

      if (reducedMotion || event.shiftKey || event.deltaMode !== 0) {
        // One mouse-wheel notch should turn a card, even at wide-card sizes.
        step(Math.sign(delta));
        return;
      }

      tween.current?.stop();
      wheelStart.current ??= position.get();
      const width = geometry.current?.gestureStep ?? 240;
      target.current = position.get() + Math.max(-1, Math.min(1, delta / width));
      setMoving(true);
      position.set(target.current);
      wheelTimer.current = window.setTimeout(() => {
        const start = wheelStart.current ?? position.get();
        const change = position.get() - start;
        const nearest = Math.round(position.get());
        moveTo(nearest === Math.round(start) && Math.abs(change) > .16 ? nearest + Math.sign(change) : nearest);
      }, 115);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelTimer.current);
    };
  }, [moveTo, position, reducedMotion, step]);

  useEffect(() => () => tween.current?.stop(), []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    // Leave the native video's control strip available for play, volume and seeking.
    if (event.target instanceof HTMLVideoElement && event.target.getBoundingClientRect().bottom - event.clientY < 52) return;
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, origin: position.get(),
      lastX: event.clientX, lastTime: event.timeStamp, velocity: 0, active: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const distance = event.clientX - pointer.x;

    if (!pointer.active) {
      const vertical = Math.abs(event.clientY - pointer.y);
      if ((event.pointerType === "mouse" && event.buttons === 0) || (vertical > 8 && vertical > Math.abs(distance))) {
        drag.current = null;
        return;
      }
      if (Math.abs(distance) < 8) return;
      window.clearTimeout(wheelTimer.current);
      wheelStart.current = null;
      tween.current?.stop();
      pointer.origin = position.get();
      pointer.active = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      setMoving(true);
    }

    const elapsed = Math.max(event.timeStamp - pointer.lastTime, 8);
    pointer.velocity = (event.clientX - pointer.lastX) / elapsed;
    pointer.lastX = event.clientX;
    pointer.lastTime = event.timeStamp;
    target.current = pointer.origin - distance / (geometry.current?.gestureStep ?? 240);
    position.set(target.current);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    drag.current = null;
    if (!pointer.active) return;

    const width = geometry.current?.gestureStep ?? 240;
    const flick = event.type === "pointerup" && event.timeStamp - pointer.lastTime < 95 ? -pointer.velocity * 145 / width : 0;
    const projection = Math.max(-.9, Math.min(.9, flick));
    const positionNow = position.get();
    const nearest = Math.round(positionNow + projection);
    const from = Math.round(pointer.origin);
    const travel = positionNow - pointer.origin;
    setDragging(false);
    moveTo(event.type === "pointerup" && nearest === from && Math.abs(travel) > .26 ? from + Math.sign(travel) : nearest);
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current || event.detail === 0) return;
    event.stopPropagation();
    event.preventDefault();
    suppressClick.current = false;
  };

  return {
    stageRef, activeIndex, moving, dragging, center, step,
    gestures: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag, onClickCapture },
  };
}
