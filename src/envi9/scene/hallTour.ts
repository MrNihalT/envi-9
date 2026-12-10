export type HallView = "left" | "ahead" | "right";
export const hallViews: readonly HallView[] = ["left", "ahead", "right"];

/** Scroll visits only the selected wall. Facing front always targets the main event. */
export function createHallRoute(count: number, view: HallView = "left"): number[] {
  if (count < 1) return [];
  if (view === "ahead") return [0];
  return Array.from({ length: count - 1 }, (_, i) => i + 1)
    .filter(index => index % 2 === (view === "left" ? 1 : 0));
}

/** The camera turns one face at a time, without wrapping or changing scroll position. */
export function turnHallView(view: HallView, direction: -1 | 1): HallView {
  return hallViews[Math.max(0, Math.min(hallViews.length - 1, hallViews.indexOf(view) + direction))];
}
