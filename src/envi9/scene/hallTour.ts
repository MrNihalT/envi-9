export type HallView = "left" | "ahead" | "right";
export const hallViews: readonly HallView[] = ["left", "ahead", "right"];

export function createHallRoute(count: number, view: HallView = "left"): number[] {
  if (count < 1) return [];
  if (view === "ahead") return [0];
  return Array.from({ length: count - 1 }, (_, i) => i + 1)
    .filter(index => index % 2 === (view === "left" ? 1 : 0));
}

export function turnHallView(view: HallView, direction: -1 | 1): HallView {
  return hallViews[Math.max(0, Math.min(hallViews.length - 1, hallViews.indexOf(view) + direction))];
}

export type HallStop = { index: number; view: HallView; approach?: boolean };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Pure scroll model shared by the camera and navigation. No timers or DOM reads. */
export function createHallTour(count: number) {
  const stops: HallStop[] = [
    ...createHallRoute(count, "left").map(index => ({ index, view: "left" as const })),
    ...createHallRoute(count, "right").map(index => ({ index, view: "right" as const })),
    { index: 0, view: "ahead", approach: true },
    { index: 0, view: "ahead" },
  ];
  let anchorScroll = 0;
  let anchorTour = 0;

  const progressAt = (scroll: number) => {
    const p = clamp(scroll);
    // A manual turn retargets the remaining walk, so scrolling can always finish at Hackathon.
    // The reverse mapping also keeps back-scrolling continuous through the anchor.
    if (p >= anchorScroll) {
      const remaining = 1 - anchorScroll;
      return remaining < .00001 ? anchorTour : anchorTour + (1 - anchorTour) * (p - anchorScroll) / remaining;
    }
    return anchorScroll < .00001 ? 0 : anchorTour * p / anchorScroll;
  };

  const sample = (scroll: number) => {
    const position = clamp(progressAt(scroll)) * (stops.length - 1);
    const before = Math.min(stops.length - 1, Math.floor(position));
    const after = Math.min(stops.length - 1, before + 1);
    const fraction = position - before;
    const current = stops[fraction < .5 ? before : after];
    return { from: stops[before], to: stops[after], fraction, current, position };
  };

  const turn = (view: HallView, scroll: number) => {
    const current = sample(scroll).current;
    const oldRoute = createHallRoute(count, current.view);
    const depth = current.view === "ahead" ? 0 : Math.max(0, oldRoute.indexOf(current.index)) / Math.max(1, oldRoute.length - 1);
    const candidates = stops.map((stop, index) => ({ stop, index })).filter(item => item.stop.view === view);
    const destination = view === "ahead" ? candidates[0] : candidates[Math.round(depth * (candidates.length - 1))];
    if (!destination) return;
    anchorScroll = clamp(scroll);
    anchorTour = destination.index / Math.max(1, stops.length - 1);
  };

  return { sample, turn, stops };
}
