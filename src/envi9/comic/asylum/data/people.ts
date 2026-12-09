/**
 * Archive photos, sponsors and personnel for the /comic Arkham edition.
 * Lists stay empty until the organizers supply real material. Never add invented
 * names, logos or photographs. In development, labeled placeholders show the layouts.
 * Sponsors come from the organizer-supplied logos in public/envi9/sponsors (shared with the 3D rotunda).
 */
import { sponsors as sponsorLogos } from "../../../data/sponsors";
import { contacts } from "../../../data/contacts";

export type ArchivePhoto = { src: string; alt: string; caption: string; year: string; category: string };
/** `tier` is shown only when the organizers confirm one; until then every plaque is equal. */
export type Sponsor = { name: string; tier?: string; logo: string; url?: string };
export type Person = { name: string; role: string; group: string; photo: string; email?: string; phone?: string; profile?: string };

/**
 * Photographs and film stills from previous ENVI festivals, supplied in public/envi9/card and
 * public/envi9/past-events (served at /card and /past-events). Captions describe only what is visible.
 * Shown in the archive reel and on the back of each evidence-wall pin.
 */
export const archivePhotos: ArchivePhoto[] = [
  { src: "/card/envipr1.webp", alt: "A singer and a costumed performer on a red-lit stage", caption: "On stage", year: "Previous edition", category: "Stage" },
  { src: "/card/envipr2.webp", alt: "ENVI team members wearing festival shirts outdoors", caption: "The crew", year: "Previous edition", category: "Organizing team" },
  { src: "/card/envipr3.webp", alt: "Three costumed festival participants standing together outdoors", caption: "Between events", year: "Previous edition", category: "Participants" },
  { src: "/card/envi-abt7.2.webp", alt: "Large red ENVI letters standing at a college entrance", caption: "The front gate", year: "Previous edition", category: "Campus" },
  { src: "/card/envipr4.webp", alt: "An illuminated ENVI 7 festival installation", caption: "The grounds", year: "Previous edition", category: "Campus" },
  { src: "/past-events/envi-5.webp", alt: "Close-up of a guitarist performing", caption: "Live music", year: "Previous edition", category: "Stage" },
  { src: "/card/envi-abt7.3.webp", alt: "Hands on a laptop keyboard, the screen showing a Deadpool graphic", caption: "At the keyboard", year: "Previous edition", category: "Competition" },
  { src: "/card/envipr6.webp", alt: "Audience in blue concert light, one arm raised", caption: "The crowd", year: "Previous edition", category: "Audience" },
  { src: "/card/envi-abt7.1.webp", alt: "Someone filming on a phone in a red-lit room", caption: "Caught on camera", year: "Previous edition", category: "Audience" },
];
export const sponsors: Sponsor[] = sponsorLogos;
/** Contact and support people, shared with the homepage crew section (public/envi9/contactAndSupport). */
export const personnel: Person[] = contacts.map(person => ({
  name: person.name, role: person.role, group: "Contact and support", photo: person.image,
  email: person.email || undefined, phone: person.phone || undefined,
}));

/** Layout previews shown only by the dev server. Clearly marked; never shipped as content. */
export const showPlaceholders = import.meta.env.DEV;

export const archivePlaceholders = [
  "Inauguration", "Technical competition", "Coding contest", "Gaming competition", "Workshop",
  "Project exhibition", "Audience moments", "Award ceremony", "Organizing team",
];

export const sponsorTierPlaceholders = ["Title sponsor", "Partner", "Partner", "Partner", "Partner"];

export const personnelGroupPlaceholders = [
  "Head of department", "Faculty coordinator", "Festival coordinator", "Student committee",
  "Technical team", "Creative team", "Event coordinator", "Volunteers",
];
