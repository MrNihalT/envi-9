/**
 * The /comic switchboard: contact and support, read from the shared support directory
 * (src/envi9/data/supportDirectory.ts), which matches each event's coordinators in events.json to the people
 * in public/envi9/contactAndSupport/contactAndSupport.json. People are stored once there; this module only
 * reshapes them for the comic and never adds anyone.
 *
 * Shape: every event, the festival help desk and the website bug desk are an `Extension` with a printed
 * extension code. Each extension lists its `Operator`s, and every operator carries ready-made `Line`s (call,
 * WhatsApp, email), so the UI never formats a number or builds a link itself. Photos are deliberately left out.
 */
import { desks, deskById, searchPeople, whatsappLink, whatsappNumber, type Desk, type Person } from "../../../data/supportDirectory";
import { emailParts, telOf } from "../../../data/contacts";

export type LineKind = "call" | "chat" | "mail";
export type Line = {
  kind: LineKind;
  href: string;
  /** What the button says. */
  text: string;
  /** Spoken name of the action, for example "Call Nihal T. on 77366 97341". */
  label: string;
  /** Opens another app or site in a new tab. */
  external: boolean;
};
export type Operator = { id: string; name: string; role: string; lines: Line[] };
export type ExtensionKind = "event" | "help" | "bug";
export type Extension = {
  id: string;
  /** Printed code, for example "EXT-04". Help lines are 00 and 99. */
  code: string;
  kind: ExtensionKind;
  title: string;
  /** Event format, or what the desk handles. */
  subtitle: string;
  /** Card suit (events) or a symbol for the help lines. */
  suit: string;
  description: string | null;
  operators: Operator[];
};
export type SearchHit = Operator & { extensions: { code: string; title: string }[] };

const linesFor = (person: Person, desk: Desk | undefined): Line[] => {
  const lines: Line[] = [];
  if (person.phone) {
    // Dial the full international number when it is known, so a local number also works from abroad.
    const number = whatsappNumber(person.phone);
    lines.push({ kind: "call", href: `tel:${number ? `+${number}` : telOf(person.phone)}`, text: person.phone, label: `Call ${person.name} on ${person.phone}`, external: false });
    const chat = whatsappLink(person, desk);
    if (chat) lines.push({ kind: "chat", href: chat, text: "WhatsApp", label: `Message ${person.name} on WhatsApp (opens WhatsApp with a message ready to send)`, external: true });
  }
  if (person.email) {
    const [user, domain] = emailParts(person.email);
    lines.push({ kind: "mail", href: `mailto:${person.email}`, text: `${user}${domain}`, label: `Email ${person.name} at ${person.email}`, external: false });
  }
  return lines;
};

const operatorOf = (person: Person, desk: Desk | undefined): Operator => ({ id: person.id, name: person.name, role: person.role, lines: linesFor(person, desk) });

const pad = (n: number) => String(n).padStart(2, "0");
const eventDesks = desks.filter(desk => !desk.general && !desk.website);
const helpDesks = desks.filter(desk => desk.general || desk.website);

const toExtension = (desk: Desk, code: string, kind: ExtensionKind): Extension => ({
  id: desk.id,
  code,
  kind,
  title: desk.title,
  subtitle: desk.kind,
  suit: desk.website ? "✱" : desk.general ? "★" : desk.suit,
  description: desk.description,
  operators: desk.people.map(person => operatorOf(person, desk)),
});

/** One extension per event, in programme order. */
export const eventExtensions: Extension[] = eventDesks.map((desk, i) => toExtension(desk, `EXT-${pad(i + 1)}`, "event"));
/** The festival help desk (EXT-00) and, when the website team is listed, the bug line (EXT-99). */
export const helpExtensions: Extension[] = helpDesks.map(desk => toExtension(desk, desk.general ? "EXT-00" : "EXT-99", desk.general ? "help" : "bug"));
export const extensions: Extension[] = [...helpExtensions.filter(ext => ext.kind === "help"), ...eventExtensions, ...helpExtensions.filter(ext => ext.kind === "bug")];
export const generalExtension = extensions.find(ext => ext.kind === "help") ?? null;
const codeOf = new Map(extensions.map(ext => [ext.id, ext.code]));

/** Everyone whose name, role or extensions match every word of the query, with the extensions they answer. */
export function searchOperators(query: string): SearchHit[] {
  return searchPeople(query).map(person => ({
    ...operatorOf(person, deskById.get(person.desks[0])),
    extensions: person.desks.flatMap(id => {
      const desk = deskById.get(id);
      return desk ? [{ code: codeOf.get(id) ?? "", title: desk.title }] : [];
    }),
  }));
}

export const operatorCount = new Set(desks.flatMap(desk => desk.people.map(person => person.id))).size;
