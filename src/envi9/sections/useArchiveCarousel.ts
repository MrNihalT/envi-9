import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";

export const archiveIndex = (index: number, count: number) => ((index % count) + count) % count;

type Drag = {
  id: number;
  kind: "pointer" | "touch";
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
  const geometry = useRef<{ cards: HTMLElement[]; radius: number; curve: number; gestureStep: number }>();
  const position = useMotionValue(0);
  const target = useRef(0);
  const tween = useRef<ReturnType<typeof animate>>();
  const wheelTimer = useRef<number>();
  const wheelStart = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const dragFrame = useRef(0);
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
      const x = scene.radius * Math.sin(angle);
      const y = scene.curve * (1 - Math.cos(angle));
      const normalizedDistance = Math.min(distance, 1);
      const focus = 1 - normalizedDistance * normalizedDistance * (3 - 2 * normalizedDistance);
      const scale = .49 + focus * .51 - .055 * Math.max(distance - 1, 0);
      const tilt = Math.max(-17, Math.min(17, offset * 8));
      card.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${tilt}deg) scale(${scale})`;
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
      const stageWidth = stage.clientWidth;
      geometry.current = {
        cards,
        radius: (cards[0].offsetWidth * .73 + 6) / Math.sin(.49),
        curve: Math.min(345, stageWidth * .4),
        gestureStep: Math.max(120, Math.min(370, stageWidth * .45)),
      };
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

  useEffect(() => () => {
    tween.current?.stop();
    cancelAnimationFrame(dragFrame.current);
  }, []);

  const beginDrag = useCallback((kind: Drag["kind"], id: number, x: number, y: number, time: number) => {
    drag.current = {
      kind, id, x, y, origin: position.get(), lastX: x, lastTime: time, velocity: 0, active: false,
    };
  }, [position]);

  const updateDrag = useCallback((x: number, y: number, time: number) => {
    const pointer = drag.current;
    if (!pointer) return false;
    const distance = x - pointer.x;

    if (!pointer.active) {
      const vertical = Math.abs(y - pointer.y);
      if (vertical > 7 && vertical > Math.abs(distance)) {
        drag.current = null;
        return false;
      }
      if (Math.abs(distance) < 7) return false;
      window.clearTimeout(wheelTimer.current);
      wheelStart.current = null;
      tween.current?.stop();
      pointer.origin = position.get();
      pointer.active = true;
      suppressClick.current = true;
      setDragging(true);
      setMoving(true);
    }

    const elapsed = Math.max(time - pointer.lastTime, 8);
    pointer.velocity = pointer.velocity * .28 + (x - pointer.lastX) / elapsed * .72;
    pointer.lastX = x;
    pointer.lastTime = time;
    target.current = pointer.origin - distance / (geometry.current?.gestureStep ?? 240);
    if (!dragFrame.current) {
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = 0;
        position.set(target.current);
      });
    }
    return true;
  }, [position]);

  const finishDrag = useCallback((time: number, released: boolean) => {
    const pointer = drag.current;
    drag.current = null;
    if (!pointer?.active) return;
    cancelAnimationFrame(dragFrame.current);
    dragFrame.current = 0;
    position.set(target.current);

    const width = geometry.current?.gestureStep ?? 240;
    const flick = released && time - pointer.lastTime < 100 ? -pointer.velocity * 125 / width : 0;
    const maxProjection = pointer.kind === "touch" ? .48 : .75;
    const projection = Math.max(-maxProjection, Math.min(maxProjection, flick));
    const positionNow = position.get();
    const nearest = Math.round(positionNow + projection);
    const from = Math.round(pointer.origin);
    const travel = positionNow - pointer.origin;
    setDragging(false);
    moveTo(released && nearest === from && Math.abs(travel) > .22 ? from + Math.sign(travel) : nearest);
  }, [moveTo, position]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onTouchStart = (event: TouchEvent) => {
      if (drag.current?.kind === "pointer") return;
      if (event.touches.length !== 1) {
        finishDrag(event.timeStamp, false);
        return;
      }
      suppressClick.current = false;
      // The video surface above the control bar has a separate drag target.
      if (event.target instanceof HTMLVideoElement) return;
      const finger = event.touches[0];
      beginDrag("touch", finger.identifier, finger.clientX, finger.clientY, event.timeStamp);
    };
    const onTouchMove = (event: TouchEvent) => {
      const pointer = drag.current;
      const finger = event.touches[0];
      if (pointer?.kind !== "touch" || event.touches.length !== 1 || finger.identifier !== pointer.id) return;
      // Claim sideways gestures only. A vertical scroll stays native to the page.
      if (updateDrag(finger.clientX, finger.clientY, event.timeStamp) && event.cancelable) event.preventDefault();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const pointer = drag.current;
      if (pointer?.kind !== "touch") return;
      const finger = Array.from(event.changedTouches).find(touch => touch.identifier === pointer.id);
      if (finger) {
        if (!pointer.active || finger.clientX !== pointer.lastX) updateDrag(finger.clientX, finger.clientY, event.timeStamp);
        finishDrag(event.timeStamp, true);
      }
    };
    const onTouchCancel = (event: TouchEvent) => {
      if (drag.current?.kind === "touch") finishDrag(event.timeStamp, false);
    };

    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    stage.addEventListener("touchend", onTouchEnd, { passive: true });
    stage.addEventListener("touchcancel", onTouchCancel, { passive: true });
    return () => {
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("touchend", onTouchEnd);
      stage.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [beginDrag, finishDrag, updateDrag]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.pointerType === "touch" || event.button !== 0 || drag.current?.kind === "touch") return;
    suppressClick.current = false;
    if (event.target instanceof HTMLVideoElement && event.target.getBoundingClientRect().bottom - event.clientY < 52) return;
    beginDrag("pointer", event.pointerId, event.clientX, event.clientY, event.timeStamp);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const pointer = drag.current;
    if (pointer?.kind !== "pointer" || pointer.id !== event.pointerId) return;
    if (!pointer.active && event.pointerType === "mouse" && event.buttons === 0) {
      drag.current = null;
      return;
    }
    const wasActive = pointer.active;
    if (updateDrag(event.clientX, event.clientY, event.timeStamp) && !wasActive) event.currentTarget.setPointerCapture(event.pointerId);
  };

  const endPointerDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.kind === "pointer" && drag.current.id === event.pointerId) finishDrag(event.timeStamp, event.type === "pointerup");
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClick.current || event.detail === 0) return;
    event.stopPropagation();
    event.preventDefault();
    suppressClick.current = false;
  };

  return {
    stageRef, activeIndex, moving, dragging, center, step,
    gestures: { onPointerDown, onPointerMove, onPointerUp: endPointerDrag, onPointerCancel: endPointerDrag, onLostPointerCapture: endPointerDrag, onClickCapture },
  };
}
