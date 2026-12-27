import type { Contract } from "./level.ts";

/** What this browser remembers: the last night opened, the furthest one unlocked and the best result of each. */
export type Progress = { unlocked: number; night: number; best: Record<string, number> };
const KEY = "envi9-lockdown-progress";
type Shelf = Pick<Storage, "getItem" | "setItem">;
/** Private windows may refuse storage altogether; the game then simply starts from Night 1. */
function shelf(): Shelf | null {
  try { return localStorage; } catch { return null; }
}
const whole = (value: unknown, low: number, high: number) => Math.max(low, Math.min(high, Math.floor(Number(value)) || low));

export function readProgress(nights: number, from: Shelf | null = shelf()): Progress {
  let saved: Partial<Progress> = {};
  try { saved = JSON.parse(from?.getItem(KEY) ?? "{}") ?? {}; } catch { /* Unreadable progress counts as none. */ }
  const unlocked = whole(saved.unlocked, 1, nights);
  const best = Object.fromEntries(Object.entries(saved.best ?? {}).filter(([, score]) => Number.isFinite(score)));
  return { unlocked, night: whole(saved.night ?? unlocked, 1, unlocked), best };
}
export function writeProgress(progress: Progress, to: Shelf | null = shelf()) {
  try { to?.setItem(KEY, JSON.stringify(progress)); } catch { /* This visit still works. */ }
}
export const bestOf = (progress: Progress, night: number, contract: Contract) => progress.best[`${night}-${contract}`] ?? 0;
/** The next night opens after any win. Only a run without a checkpoint counts as a best. */
export function recordWin(progress: Progress, nights: number, night: number, contract: Contract, score: number, assisted: boolean): Progress {
  const best = { ...progress.best };
  if (!assisted) best[`${night}-${contract}`] = Math.max(bestOf(progress, night, contract), score);
  return { ...progress, best, unlocked: Math.max(progress.unlocked, Math.min(nights, night + 1)) };
}
/** The best score from before there were nights. It used another formula, so it is shown on its own. */
export function earlierBest(contract: Contract, from: Shelf | null = shelf()) {
  try { return Number(from?.getItem(`envi9-lockdown-best-${contract}`)) || 0; } catch { return 0; }
}
