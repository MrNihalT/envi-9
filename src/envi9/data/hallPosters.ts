import { events } from "./events";
import type { Envi9Event } from "./types";

/** Organizer posters for the asylum event hall and its event details, from each record's `hallPosters` in events.json. */
export type HallPoster = NonNullable<Envi9Event["hallPosters"]>[number];

export const hallPosters: Record<string, HallPoster[]> = Object.fromEntries(
  (events as Envi9Event[]).filter(event => event.hallPosters?.length).map(event => [event.id, event.hallPosters!]),
);
