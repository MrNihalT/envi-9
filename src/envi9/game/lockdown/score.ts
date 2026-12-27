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

export const POINTS = { time: 1000, stealth: 1000, spotted: 150, second: 20, card: 200, gadget: 50, blackout: 1.5 } as const;
const GRADES = [["S", 2300], ["A", 1900], ["B", 1450], ["C", 950]] as const;
const walks = new WeakMap<Level, Partial<Record<Contract, number>>>();
function quickest(level: Level, contract: Contract) {
  const known = walks.get(level) ?? {};
  walks.set(level, known);
  return known[contract] ??= shortestWalk(level, contract);
}
export type Result = { contract: Contract; limit: number; shortest: number; elapsed: number; spottings: number; exposed: number; cards: number; gadgets: number };
/** Points for one night. The grade ignores the Blackout bonus, so it means the same in both modes. */
export function scoreOf({ contract, limit, shortest, elapsed, spottings, exposed, cards, gadgets }: Result) {
  const time = Math.round(Math.max(0, Math.min(1, (limit - elapsed) / Math.max(1, limit - shortest))) * POINTS.time);
  const stealth = Math.max(0, POINTS.stealth - POINTS.spotted * spottings - POINTS.second * Math.floor(exposed));
  const parts = { time, stealth, cards: cards * POINTS.card, gadgets: gadgets * POINTS.gadget };
  const base = parts.time + parts.stealth + parts.cards + parts.gadgets;
  const total = contract === "blackout" ? Math.round(base * POINTS.blackout) : base;
  return { ...parts, base, total, grade: GRADES.find(([, least]) => base >= least)?.[0] ?? "D" };
}
export function getScore(run: Run) {
  return scoreOf({
    contract: run.contract, limit: run.limit, shortest: quickest(run.level, run.contract), elapsed: run.time,
    spottings: run.spottings, exposed: run.exposed, cards: run.cards, gadgets: run.charges + run.fogCharges,
  });
}
