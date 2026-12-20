/**
 * Loads src/envi9/data/events.json, the single place to manage ENVI 9 events and their images (shape: events.schema.json
 * and types.ts). The hall posters, event directory, detail dialog, schedule and /comic pages all read it.
 * Optional text fields left empty ("") are dropped here so the pages show them as pending.
 */
import data from "./events.json";

const CATEGORIES = ["Build", "Battle", "Create", "Explore"];
const OPTIONAL_TEXT = ["eligibility", "participation", "teamSize", "maxParticipants", "prizePool", "registrationDeadline", "registrationUrl", "organizer", "contact"];

/** @param {Record<string, unknown>} raw @param {number} index */
function clean(raw, index) {
  const event = { ...raw };
  for (const key of OPTIONAL_TEXT) if (typeof event[key] === "string" && !event[key].trim()) delete event[key];
  if (Array.isArray(event.objectives) && !event.objectives.length) delete event.objectives;
  if (event.payment == null) delete event.payment;
  if (import.meta.env.DEV) {
    const where = `events.json event #${index + 1} (${event.id ?? "no id"})`;
    if (!event.id || !event.title) console.warn(`${where}: id and title are required.`);
    if (!CATEGORIES.includes(event.category)) console.warn(`${where}: category must be one of ${CATEGORIES.join(", ")}.`);
    if (![1, 2, null].includes(event.day)) console.warn(`${where}: day must be 1, 2 or null.`);
  }
  return event;
}

/** Poster lower bands (fee, date, phones, QR) are sample data until this is true. */
export const postersConfirmed = data.postersConfirmed === true;

/** @type {import('./types').Envi9Event[]} */
/** Records marked `hidden: true` (e.g. a cancelled event) stay in the JSON but appear nowhere on the site. */
export const events = data.events.filter(raw => raw.hidden !== true).map(clean);

if (import.meta.env.DEV) {
  const ids = events.map(event => event.id);
  const duplicate = ids.find((id, index) => ids.indexOf(id) !== index);
  if (duplicate) console.warn(`events.json: duplicate event id "${duplicate}".`);
}
