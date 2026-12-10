export type HallView = "left" | "ahead" | "right";
export const hallViews: readonly HallView[] = ["left", "ahead", "right"];

export function createHallRoute(count: number, view: HallView = "left"): number[] {
  if (count < 1) return [];
  if (view === "ahead") return [0];
  const route = Array.from({ length: count - 1 }, (_, i) => i + 1)
    .filter(index => index % 2 === (view === "left" ? 1 : 0));
  // Continue around the far end of the hall instead of racing back to its entrance.
  return view === "right" ? route.reverse() : route;
}

export function turnHallView(view: HallView, direction: -1 | 1): HallView {
  return hallViews[Math.max(0, Math.min(hallViews.length - 1, hallViews.indexOf(view) + direction))];
}

export type HallStop = { index: number; view: HallView; approach?: boolean; approachZ?: number };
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
  const marks = [0];
  for (let i = 1; i < stops.length; i++) {
    const changingWall = stops[i - 1].view !== stops[i].view;
    marks.push(marks[i - 1] + (changingWall ? 3 : stops[i - 1].approach ? 1.8 : 1));
  }
  const total = marks[marks.length - 1];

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
    const distance = clamp(progressAt(scroll)) * total;
    let before = 0;
    while (before < stops.length - 1 && distance >= marks[before + 1]) before++;
    const after = Math.min(stops.length - 1, before + 1);
    const fraction = before === after ? 0 : (distance - marks[before]) / (marks[after] - marks[before]);
    const position = before + fraction;
    const current = stops[fraction < .5 ? before : after];
    return { from: stops[before], to: stops[after], fraction, current, position };
  };

  const turn = (view: HallView, scroll: number) => {
    const current = sample(scroll).current;
    const candidates = stops.map((stop, index) => ({ stop, index })).filter(item => item.stop.view === view);
    const depth = Math.floor(Math.max(0, current.index - 1) / 2);
    if (view === "ahead" && candidates[0]) {
      candidates[0].stop.approachZ = Math.max(-89.5, -55.5 - depth * 8 - (depth >= 4 ? 8 : 0));
    }
    const destination = view === "ahead" ? candidates[0] : candidates.reduce((best, item) =>
      Math.abs(Math.floor((item.stop.index - 1) / 2) - depth) < Math.abs(Math.floor((best.stop.index - 1) / 2) - depth) ? item : best,
    candidates[0]);
    if (!destination) return;
    anchorScroll = clamp(scroll);
    anchorTour = marks[destination.index] / total;
  };

  return { sample, turn, stops };
}
