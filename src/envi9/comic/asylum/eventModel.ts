import { events } from "../../data/events";
import { dayDate } from "../../data/festival";
import type { Envi9Event as BaseEvent } from "../../data/types";

/**
 * Optional case-file details the /comic pages can show. They live here so the shared event type stays
 * unchanged; add them to records in events.json only once the organizers confirm them.
 */
export type Envi9Event = BaseEvent & Partial<{
  objectives: string[];
  eligibility: string;
  /** "Individual", "Team", or both. */
  participation: string;
  teamSize: string;
  registrationDeadline: string;
  /** Only set once registrations are open; registration actions stay hidden otherwise. */
  registrationUrl: string;
  /** Set to true after the event has taken place. */
  completed: boolean;
  organizer: string;
  contact: string;
}>;

/** Empty and "TBA" values read as pending rather than as real facts. */
const isPending = (value: string | null | undefined) => !value || !value.trim() || value.trim().toUpperCase() === "TBA";

/** The /comic edition reads the same records as the rest of the site: src/envi9/data/events.json. */
export type Status = "pending" | "open" | "closed" | "completed";

export type CaseFile = Envi9Event & { code: string; slug: string; number: number; status: Status };

export const statusLabel: Record<Status, string> = {
  pending: "Details pending",
  open: "Registration open",
  closed: "Registration closed",
  completed: "Completed",
};

export const categoryLine: Record<Envi9Event["category"], string> = {
  Build: "Code, ship, survive the clock.",
  Battle: "Argue, outwit, outlast.",
  Create: "Design that grabs attention.",
  Explore: "Stages, puzzles and locked doors.",
};

function statusOf(event: Envi9Event): Status {
  if (event.completed) return "completed";
  // An organizer-supplied form link is confirmed, so it opens registration even while other details are pending.
  if (event.registrationUrl) return "open";
  if (event.preview) return "pending";
  return "closed";
}

export const caseFiles: CaseFile[] = (events as Envi9Event[]).map((event, index) => ({
  ...event,
  slug: event.id,
  number: index + 1,
  code: `EXP-${String(index + 1).padStart(2, "0")}`,
  status: statusOf(event),
}));

export const categories = [...new Set(caseFiles.map(file => file.category))];

export const findCase = (slug: string) => caseFiles.find(file => file.slug === slug);

/** A confirmed value, or null so callers render a "pending" label. */
export const known = (value: string | null | undefined) => (isPending(value) ? null : value!.trim());

export const dayLabel = (file: CaseFile) => file.preEvent ? known(file.preEventDate) ?? "Pre-event" : file.day ? `Day ${file.day} · ${dayDate(file.day)}` : null;

/** Every ENVI event is run by the department; a record names another organizer only if it says so. */
export const organizerOf = (file: CaseFile, department: string, college: string) => known(file.organizer) ?? `${department}, ${college}`;
