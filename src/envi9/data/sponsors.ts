/**
 * Sponsors, read at build time from public/envi9/sponsors/sponsors.json (logos sit beside it and are
 * served at /sponsors). Used by the 3D sponsors rotunda and the /comic sponsors wall.
 * Edit the JSON and rebuild. Optional fields: `tier` (e.g. "Title sponsor"; shown on the comic plaque,
 * and a tiered first entry gets the large lead plaque) and `url` (makes the comic plaque a link).
 */
import data from "virtual:sponsors";

export type Sponsor = { name: string; logo: string; tier?: string; url?: string; confirmed?: boolean };
// Keep confirmed partner names visible without requesting their logo images yet.
export const sponsorLogosVisible = false;

// The archived list is kept for reference. Only explicitly confirmed ENVI 9 sponsors appear publicly.
export const sponsors: Sponsor[] = (data as Sponsor[]).filter(sponsor => sponsor.confirmed === true && sponsor.name && sponsor.logo);
