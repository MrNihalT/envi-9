import { events } from "./events";
import type { Envi9Event } from "./types";
import jokerArtwork from "../assets/joker-playing-card.jpg";

/** Playing-card suit for each event category, shared by the event cards and the event dialog. */
export const categorySuits: Record<Envi9Event["category"], string> = { Build: "♠", Battle: "♥", Create: "♦", Explore: "♣" };

/** Card art from public/envi9/cardImages (served at /cardImages). Focus keeps each face in frame. */
export const cardArt: Record<string, { src: string; focus: string }> = {
  "star-of-envi": { src: "/cardImages/harley.webp", focus: "50% 38%" },
  "escape-room": { src: "/cardImages/riddler.jpg", focus: "50% 22%" },
  "vibe-coding": { src: "/cardImages/bane.webp", focus: "48% 30%" },
  "ad-poster-making": { src: "/cardImages/penguin.jpg", focus: "48% 28%" },
  "debate": { src: "/cardImages/twoface.avif", focus: "80% 30%" },
  "ui-ux": { src: "/cardImages/scarecrow.webp", focus: "50% 42%" },
  "quiz": { src: "/cardImages/constantine-web.webp", focus: "50% 34%" },
};

/** Art shown in the event dialog: the card image, or the main event's Joker card artwork. */
export const dialogArt = (id: string) => cardArt[id] ?? (id === "hackathon" ? { src: jokerArtwork, focus: "57% 25%" } : null);

/** Two-digit file number in programme order ("01"…). */
export const fileNumber = (id: string) => String((events as Envi9Event[]).findIndex(e => e.id === id) + 1).padStart(2, "0");

/** Full-size original of a poster: /posters/web/quiz.jpg → /posters/quiz-poster.svg. */
export const posterOriginal = (web: string) => web.replace("/posters/web/", "/posters/").replace(/\.jpg$/, "-poster.svg");

/**
 * The posters share one template whose lower band (prize pool, fee, date, time, venue, coordinator phone
 * numbers and a "scan to register & pay" QR code) still carries sample values, e.g. +91 98765 43210 on every
 * poster. Until the organizers verify that band, the site shows only the title section
 * (posters/web/<name>-top.webp, 900×690) and offers no full-size view. Set to true once every printed detail
 * and QR code has been checked.
 */
export const posterDetailsConfirmed = false;
/** The poster image the site may show: the full poster once confirmed, otherwise its title section. */
export const displayPoster = (web: string) => (posterDetailsConfirmed ? web : web.replace(/\.jpg$/, "-top.webp"));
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
  registrationDeadline: string;
  organizer: string;
  contact: string;
}>;

/** Empty and "TBA" values read as pending rather than as real facts. */
export const known = (value: string | null | undefined) => (!value || !value.trim() || value.trim().toUpperCase() === "TBA" ? null : value);
