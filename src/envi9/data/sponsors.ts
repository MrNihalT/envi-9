/**
 * Sponsors, read at build time from public/envi9/data/sponsors.json (logos are in public/envi9/images/sponsors and are
 * served at /sponsors). Used by the 3D sponsors rotunda and the /comic sponsors wall.
 * Edit the JSON and rebuild. Optional fields: `tier` (e.g. "Title sponsor"; shown on the comic plaque,
 * and a tiered first entry gets the large lead plaque) and `url` (makes the comic plaque a link).
 */
import data from "virtual:sponsors";

export type Sponsor = { name: string; logo: string; tier?: string; url?: string };
// Show each sponsor's logo from public/envi9/sponsors in the marquee and the 3D sponsors room.
export const sponsorLogosVisible = true;

export const sponsors: Sponsor[] = (data as Sponsor[]).filter(sponsor => sponsor.name && sponsor.logo);
