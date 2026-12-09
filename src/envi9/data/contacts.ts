/**
 * Contact and support people, read at build time from public/envi9/contactAndSupport/contactAndSupport.json
 * (photos sit beside it and are served at /contactAndSupport). Used by the homepage crew section and the
 * /comic personnel roster. Edit the JSON and rebuild; empty fields are simply not shown.
 */
import data from "virtual:contacts";

export type Contact = { name: string; role: string; email: string; phone: string; image: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export const contacts: Contact[] = data
  .map(person => ({ name: text(person.name), role: text(person.role), email: text(person.email), phone: text(person.phone), image: text(person.image) }))
  .filter(person => person.name);

/** "Dr. Anima P." → "AP"; honorifics are skipped. */
export const initialsOf = (name: string) =>
  name.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").split(/[\s.]+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join("");

/** First name without an honorific, for the autograph: "Dr. Anima P." → "Anima". */
export const firstNameOf = (name: string) => name.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").split(/\s+/)[0];

/** "name@gmail.com" → ["name", "@gmail.com"], so long addresses wrap at the @ rather than mid-word. */
export const emailParts = (email: string): [string, string] => {
  const at = email.lastIndexOf("@");
  return at > 0 ? [email.slice(0, at), email.slice(at)] : [email, ""];
};

/** A `tel:` link value: digits and a leading +. */
export const telOf = (phone: string) => phone.replace(/[^\d+]/g, "");
