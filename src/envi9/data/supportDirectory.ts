/**
 * The event-first support directory: every event from events.json, plus a General support desk.
 *
 * People are stored once. Each event's `coordinators` (events.json) are matched by name to the people in
 * public/envi9/contactAndSupport/contactAndSupport.json, so one person can serve several events without a
 * second profile. Anyone in the contact list who coordinates no event is on the General support desk.
 * This module only reads the data; it never changes it.
 */
import { events } from "./events";
import type { Envi9Event } from "./types";
import { contacts, telOf, type Contact } from "./contacts";
import { categorySuits } from "./eventMeta";

export type Person = Contact & { id: string; desks: string[] };

export type Desk = {
  id: string;
  title: string;
  kind: string;
  suit: string;
  description: string | null;
  people: Person[];
  /** The festival help desk, or the website team's bug desk; neither is an event. */
  general?: boolean;
  website?: boolean;
  /** What a WhatsApp message to this desk asks about. */
  topic?: string;
};

const keyOf = (name: string) => name.toLowerCase().replace(/^(dr|prof|mr|mrs|ms)\.?\s+/, "").replace(/[^a-z0-9]/g, "");

const byKey = new Map<string, Person>();
contacts.forEach((contact, index) => {
  const key = keyOf(contact.name);
  if (!byKey.has(key)) byKey.set(key, { ...contact, id: `person-${index}`, desks: [] });
});

const personFor = (name: string, phone: string) => {
  const key = keyOf(name);
  let person = byKey.get(key);
  if (!person) {
    person = { name: name.trim(), role: "", email: "", phone: phone.trim(), image: "", id: `person-${byKey.size}`, desks: [] };
    byKey.set(key, person);
  }
  if (!person.phone && phone.trim()) person.phone = phone.trim();
  return person;
};

const pendingText = /will be announced/i;

const eventDesks: Desk[] = (events as Envi9Event[]).map(event => {
  const people = (event.coordinators ?? [])
    .filter(entry => entry.name.trim())
    .map(entry => personFor(entry.name, entry.phone));
  people.forEach(person => { if (!person.desks.includes(event.id)) person.desks.push(event.id); });
  return {
    id: event.id,
    title: event.title,
    kind: event.kind,
    suit: categorySuits[event.category],
    description: event.description && !pendingText.test(event.description) ? event.description : null,
    people,
  };
});

// Anyone without an event: the website team (by role) report bugs; everyone else is general support.
const isWebsiteTeam = (person: Person) => /\bweb\s*site\b|\bwebsite\b|\bweb developer\b/i.test(person.role);
const unassigned = [...byKey.values()].filter(person => !person.desks.length);
const websitePeople = unassigned.filter(isWebsiteTeam);
const generalPeople = unassigned.filter(person => !isWebsiteTeam(person));
websitePeople.forEach(person => person.desks.push("website"));
generalPeople.forEach(person => person.desks.push("general"));

export const generalDesk: Desk = {
  id: "general",
  title: "General support",
  kind: "Festival help desk",
  suit: "★",
  description: "Registration, venue, timings, payments or anything else about ENVI 9 that is not tied to one event.",
  people: generalPeople,
  general: true,
  topic: "ENVI 9",
};

export const websiteDesk: Desk = {
  id: "website",
  title: "Report a bug",
  kind: "Website team",
  suit: "✱",
  description: "Something broken, missing or wrong on this website? Tell the people who built it.",
  people: websitePeople,
  website: true,
  topic: "the ENVI 9 website",
};

export const desks: Desk[] = [...eventDesks, generalDesk, ...(websitePeople.length ? [websiteDesk] : [])];
export const deskById = new Map(desks.map(desk => [desk.id, desk]));
export const people: Person[] = [...byKey.values()];

/**
 * The international number WhatsApp needs, as digits only, or null if the number can't be used.
 * Formatting is stripped; a local ten-digit number (or one with a leading 0) is Indian and gets 91 once.
 * A number written with "+" or already starting 91 keeps its own country code.
 */
export const whatsappNumber = (phone: string) => {
  const raw = telOf(phone);
  let digits = raw.replace(/^\+/, "");
  if (!raw.startsWith("+")) {
    if (/^0\d{10}$/.test(digits)) digits = digits.slice(1);
    if (/^\d{10}$/.test(digits)) digits = `91${digits}`;
  }
  return /^\d{11,15}$/.test(digits) ? digits : null;
};

/** What the participant is asking about: the event (with its format when the name differs), or ENVI 9. */
export const topicOf = (desk: Desk | undefined) =>
  !desk ? "ENVI 9" : desk.topic ?? (desk.title.toLowerCase() === desk.kind.toLowerCase() ? desk.title : `${desk.title} (${desk.kind})`);

/**
 * Click-to-chat link that opens a chat with this person (app on phones, WhatsApp Web elsewhere) with a
 * message typed in but not sent. `desk` is the event the visitor reached them through.
 */
export const whatsappLink = (person: Person, desk: Desk | undefined) => {
  const number = person.phone ? whatsappNumber(person.phone) : null;
  if (!number) return null;
  const message = `Hi ${person.name}, I have a query regarding ${topicOf(desk)}. Could you please help me with it?`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

const fold = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** People whose name, role or events match every word of the query. */
export function searchPeople(query: string): Person[] {
  const words = fold(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  return people.filter(person => {
    const haystack = fold([person.name, person.role, ...person.desks.flatMap(id => {
      const desk = deskById.get(id);
      return desk ? [desk.title, desk.kind] : [];
    })].join(" "));
    return words.every(word => haystack.includes(word));
  });
}
