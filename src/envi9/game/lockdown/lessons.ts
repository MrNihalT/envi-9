import { distance } from "./space.ts";
import { stopOf, type Run } from "./state.ts";

/** What Night 1 explains, each once, at the moment it is useful. */
export type Lesson = "walk" | "follow" | "hide" | "gadget" | "call" | "harley";
export const LESSON_SECONDS = 6.5;
export function lessonFor(run: Run, taught: ReadonlySet<Lesson>): Lesson | null {
  const near = distance(run.player, run.bat), intercom = stopOf(run, "L");
  const due: [Lesson, boolean][] = [
    ["gadget", run.alert > .3 && run.charges + run.fogCharges > 0],
    ["hide", near < 9 && run.time > 3],
    ["walk", run.time > .4 && run.paces < 4],
    ["follow", run.paces > 7 && !run.key],
    ["call", run.key && !run.rescued && !run.tricked && !!intercom && distance(run.player, intercom) < 7],
    ["harley", run.rescued],
  ];
  return due.find(([lesson, now]) => now && !taught.has(lesson))?.[0] ?? null;
}
