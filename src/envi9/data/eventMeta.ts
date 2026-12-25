import { events, postersConfirmed } from "./events";
import type { Envi9Event } from "./types";
import jokerArtwork from "../assets/joker-playing-card.webp";

/** Playing-card suit for each event category, shared by the event cards and the event dialog. */
export const categorySuits: Record<Envi9Event["category"], string> = { Build: "♠", Battle: "♥", Create: "♦", Explore: "♣" };

/** Card art per event id, from each record's `card` field in events.json. Focus keeps each face in frame. */
export const cardArt: Record<string, { src: string; focus: string }> = Object.fromEntries(
  (events as Envi9Event[]).filter(event => event.card).map(event => [event.id, event.card!]),
);

/** Art shown in the event dialog: the card image, or the main event's Joker card artwork. */
export const dialogArt = (id: string) => cardArt[id] ?? (id === "hackathon" ? { src: jokerArtwork, focus: "57% 25%" } : null);

/** Two-digit file number in programme order ("01"…). */
export const fileNumber = (id: string) => String((events as Envi9Event[]).findIndex(e => e.id === id) + 1).padStart(2, "0");

/** Full poster for a poster copy: /images/events/posters/quiz.webp → /images/events/posters/full/quiz-poster.webp. */
export const posterOriginal = (web: string) => web.replace("/images/events/posters/", "/images/events/posters/full/").replace(/\.webp$/, "-poster.webp");

/**
 * The posters share one template whose lower band (prize pool, fee, date, time, venue, coordinator phone
 * numbers and a "scan to register & pay" QR code) still carries sample values, e.g. +91 98765 43210 on every
 * poster. Until the organizers verify that band, the site shows only the title section
 * (images/events/posters/<name>-top.webp, 900×690) and offers no full-size view. Set to true once every printed detail
 * and QR code has been checked: set `postersConfirmed` in events.json.
 */
export const posterDetailsConfirmed = postersConfirmed;
/** The poster image the site may show: the full poster once confirmed, otherwise its title section. */
export const displayPoster = (web: string) => (posterDetailsConfirmed ? web : web.replace(/\.webp$/, "-top.webp"));
export const displayPosterSize = posterDetailsConfirmed ? { width: 900, height: 1200 } : { width: 900, height: 690 };

/**
 * Optional details an event record may carry once the organizers confirm them (same fields the /comic case files read).
 * Missing values are shown as pending.
 */
export type EventDetails = Envi9Event & Partial<{
  objectives: string[];
  eligibility: string;
  participation: string;
  teamSize: string;
  maxParticipants: string;
  prizePool: string;
  registrationDeadline: string;
  organizer: string;
  contact: string;
}>;

/** Empty and "TBA" values read as pending rather than as real facts. */
export const known = (value: string | null | undefined) => (!value || !value.trim() || value.trim().toUpperCase() === "TBA" ? null : value);
