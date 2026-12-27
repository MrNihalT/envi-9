import type { Contract, Level, Task, TaskKind } from "./level.ts";
import type { DoorState } from "./doors.ts";
import type { Mover } from "./movement.ts";
import type { Passage } from "./nav.ts";
import type { Reason } from "./senses.ts";
import { tileOf, type Point } from "./space.ts";

/** The whole state of one rescue. Plain values only, so a run can be copied, compared and replayed. */
export type Phase = "playing" | "paused" | "won" | "caught" | "timeout";
export type Gadget = "pop" | "fog";
/** What Batman is doing. His body, his voice line and the HUD all show it. */
export type Mood = "patrol" | "curious" | "investigate" | "chase" | "search" | "return";
export type Walker = Point & {
  yaw: number;
  /** How far the head is turned from the body. It always moves first. */
  look: number;
  path: Point[]; goal: Point | null; replansAt: number;
  /** Steps taken so far, with fractions, and the speed right now. */
  paces: number; speed: number;
};
export type Guard = Walker & { loop: number; beat: number };
/** Anything that can notice the Joker keeps its own suspicion. */
export type Watch = { alert: number; visible: boolean; spotted: boolean };
export type Orderly = Guard & Watch & { state: "patrol" | "curious" | "alarm"; until: number; focus: Point | null;
  /** When he may next report running that he only heard. */
  radioAt: number };
export type Camera = Point & Watch & { base: number; yaw: number; sweep: number; period: number; quietUntil: number };
export type Checkpoint = { player: Point; yaw: number; used: number[]; key: boolean; power: boolean; camerasOff: boolean; cards: number };

export type Run = Mover & {
  phase: Phase; contract: Contract; time: number; limit: number; pitch: number;
  /** The one source of chance in a run. The same seed and input always play out the same way. */
  random: { seed: number };
  /** The flashlight, as the guards see it. */
  light: boolean;
  key: boolean; power: boolean; camerasOff: boolean; rescued: boolean; used: Set<number>; cards: number;
  doors: DoorState[];
  /** Doorways closed right now, by a door or a shutter, and those closed for good by a shutter. */
  shut: Set<number>; sealed: Set<number>;
  /** Seconds of running without a rest. Long runs echo through the building. */
  racket: number;
  /** Seconds spent pushing against a closed door. */
  pushing: number;
  checkpoint: Checkpoint | null; assisted: boolean;

  /** Batman's suspicion, 0 to 1. */
  alert: number; visible: boolean; spotted: boolean;
  reason: Reason | null; heardUntil: number;
  /** Times any suspicion passed one half, and seconds in anyone's sight. */
  spottings: number; exposed: number;
  /** A round Batman passed over on a hunch. He walks it next, so no part of the building is left out. */
  passed: number[];
  bat: Guard; mood: Mood; moodSince: number; rushing: boolean; focus: Point | null; spots: Point[]; waitUntil: number;
  staff: Orderly[]; cams: Camera[]; alarmUntil: number;

  harley: Walker; waiting: boolean; low: boolean;
  tricked: boolean; calls: number; traced: boolean; guarded: boolean; untilLured: number; lureDuration: number; lure: Point | null;
  kit: Gadget; lastGadget: Gadget; equippedAt: number; charges: number; fogCharges: number; gadgetTime: number;
  puff: Point | null; puffUntil: number; smoke: Point | null; smokeUntil: number;
  message: string; messageUntil: number;
  /** A line someone says out loud, shown as a caption. */
  cue: { who: string; text: string; id: number; until: number };
};

export const gateOpen = ({ rescued }: Pick<Run, "rescued">) => rescued;
/** What is open to someone on foot. */
export const passage = (run: Pick<Run, "rescued" | "shut">): Passage => ({ gate: gateOpen(run), shut: run.shut });
/** What is open to someone who opens doors on the way: only shutters stop them. */
export const footpath = (run: Pick<Run, "rescued" | "sealed">): Passage => ({ gate: gateOpen(run), shut: run.sealed });
/** How well lit a spot is, from 0 to 1. Dark wings and Blackout make the Joker harder to notice. */
export function litAt(run: Pick<Run, "level" | "power" | "contract">, p: Point) {
  const region = run.level.regions[run.level.regionAt[tileOf(p.z) * run.level.width + tileOf(p.x)]];
  return (region?.dark && !run.power ? .3 : 1) * (run.contract === "blackout" ? .8 : 1);
}
export function tell(run: Run, message: string) { run.message = message; run.messageUntil = run.time + 3.4; }
export function say(run: Run, who: string, text: string) { run.cue = { who, text, id: run.cue.id + 1, until: run.time + 2.6 }; }
export const stopOf = (run: { level: Level }, kind: TaskKind): Task | undefined => run.level.stops.find(stop => stop.kind === kind);
export const roomOf = (run: { level: Level }, kind: TaskKind) => stopOf(run, kind)?.room ?? "";
export function roomAt(level: Level, p: Point) {
  return level.regions[level.regionAt[tileOf(p.z) * level.width + tileOf(p.x)]]?.name ?? "";
}
