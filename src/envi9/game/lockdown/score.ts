import type { Contract, Level, TaskKind } from "./level.ts";
import { SPEED } from "./movement.ts";
import { walkLength } from "./nav.ts";
import type { Run } from "./state.ts";

/** Seconds the shortest walk through every main task takes, tile by tile at walking speed. */
export function shortestWalk(level: Level, contract: Contract) {
  const tasks: TaskKind[] = [...level.tasks];
  if (contract === "blackout" && !tasks.includes("F")) tasks.splice(tasks.indexOf("G"), 0, "F");
  let from = level.start, length = 0;
  for (const kind of tasks) {
    const stop = level.stops.find(item => item.kind === kind);
    if (!stop) continue;
    length += walkLength(level, from, stop, false);
    from = stop;
  }
  return Math.round(length / SPEED.walk);
}
export const LIMIT_FACTOR = { story: 3, blackout: 2.25 } as const;
export function limitFor(level: Level, contract: Contract) {
  return level.limits?.[contract] ?? Math.round(shortestWalk(level, contract) * LIMIT_FACTOR[contract]);
}

export function getScore(run: Run) {
  const time = Math.max(0, Math.floor((run.limit - run.time) * 8));
  const stealth = Math.round(650 * (1 - run.peak));
  const cards = run.cards * 200;
  return { time, stealth, cards, total: time + stealth + cards };
}
