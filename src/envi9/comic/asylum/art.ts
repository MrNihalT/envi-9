/** Artwork from public/envi9 used on the /comic edition. Rights status: docs/envi9-image-sources.md. */
import { events } from "../../data/events";
import type { Envi9Event } from "../../data/types";

export type Art = { src: string; pos: string };

/** Event artwork per id, from each record's `comic.art` in src/envi9/data/events.json. */
export const eventArt: Record<string, Art> = Object.fromEntries(
  (events as Envi9Event[]).filter(event => event.comic?.art).map(event => [event.id, { src: event.comic!.art!.src, pos: event.comic!.art!.focus }]),
);

/**
 * Organizer posters per id, from each record's `eventPoster` in events.json: 900×1200 WebP copies in
 * public/envi9/images/events/posters (the original SVGs, which embed 2.5–11 MB of raster art, are kept in design-source/). They are shown on the case-file evidence page.
 */
export const eventPoster: Record<string, string> = Object.fromEntries(
  (events as Envi9Event[]).filter(event => event.eventPoster).map(event => [event.id, event.eventPoster!]),
);

/** The organizers' full posters (1205×1600 WebP renders of the original SVGs in images/events/posters/full), opened from the poster viewer. */
export const posterOriginal = (web: string) => web.replace("/images/events/posters/", "/images/events/posters/full/").replace(/\.webp$/, "-poster.webp");

export const statArt = ["/images/scene/door-clown-mask-1.webp", "/images/scene/door-clown-mask-2.webp", "/images/scene/door-clown-mask-3.webp", "/images/scene/floor-mask-joker.webp"];

/* Evidence wall (public/envi9/images/characters). Notes are original captions; alt text describes each image. */
export type EvidencePin = { src: string; code: string; note: string; alt: string; ratio: string };

export const evidencePins: EvidencePin[] = [
  { src: "/images/characters/6e8303966381ad3cb7148aab99b2fe5f.webp", code: "01", ratio: "1440 / 2569", note: "Prime suspect. Still laughing.", alt: "Comic illustration of the Joker laughing wildly, green hair and purple collar" },
  { src: "/images/characters/0bff5e1d739f7beaa94b6aa55e924e7c.webp", code: "02", ratio: "640 / 804", note: "The city sign, lit at midnight.", alt: "A tall tower with a glowing neon Gotham sign under a stormy sky" },
  { src: "/images/characters/6a5fd710816d627c37936abc40f519c6.webp", code: "03", ratio: "790 / 1200", note: "Left a riddle at every door.", alt: "Painted figure in a green suit and hat covering his face, a red question mark above" },
  { src: "/images/characters/5a9437655d71a22168aa1ca837fc6b47.webp", code: "04", ratio: "626 / 351", note: "Last seen near the manor in the fog.", alt: "A gothic mansion half hidden in mist behind bare trees" },
  { src: "/images/characters/aef1f6085a35f0672f5d581abbb7b1fb.webp", code: "05", ratio: "768 / 1200", note: "Two sides to every story.", alt: "Pop-art portrait of Two-Face, one half calm, one half scarred" },
  { src: "/images/characters/5d62141798a8e2bf3171e97a97822018.webp", code: "06", ratio: "661 / 960", note: "Umbrella, top hat, no alibi.", alt: "Comic illustration of the Penguin in a fur coat and top hat beside barbed wire" },
  { src: "/images/characters/60a8baed01d6bdfe18e0b601d0d30656.webp", code: "07", ratio: "1024 / 634", note: "The front gate. Unlocked.", alt: "Black-and-white photo of the Arkham Asylum entrance sign" },
  { src: "/images/characters/a5ec786205f78e42b975d0bf1c5e19ca.webp", code: "08", ratio: "900 / 1366", note: "Broke out of Block C.", alt: "Comic illustration of Bane standing over rubble in the city" },
  { src: "/images/characters/2b81b8ac750b8035bb7d7b0206810666.webp", code: "09", ratio: "736 / 1308", note: "The one in the red helmet.", alt: "Close-up of a red helmet with white eye slits against black" },
  { src: "/images/characters/67de6b2160578913123fe5158a73ed08.webp", code: "10", ratio: "696 / 1177", note: "Heads or tails?", alt: "Two-Face in a white suit flipping a giant coin" },
  { src: "/images/characters/cf970494bd582b1de42a6a5b20cab946.webp", code: "11", ratio: "1 / 1", note: "Smile for the camera.", alt: "Black-and-white painting of the Joker pulling his scarred grin wide" },
  { src: "/images/characters/91cdea15909852d260ed66ffb2faf109.webp", code: "12", ratio: "1280 / 591", note: "Rooftops, east district.", alt: "Monochrome panorama of old city rooftops and towers" },
  { src: "/images/characters/be47cff5b788e035b3bdbb3789f659b2.webp", code: "13", ratio: "720 / 1280", note: "Ink-blot mask. Says nothing.", alt: "Comic illustration of a man in a fedora and trench coat with an ink-blot mask" },
  { src: "/images/characters/608196c11a367938fa092fde9b0261aa.webp", code: "14", ratio: "720 / 1680", note: "Seen walking out of the red fog.", alt: "A huge masked figure emerging from red smoke" },
  { src: "/images/characters/penguin.webp", code: "15", ratio: "1079 / 1316", note: "The boss upstairs.", alt: "Illustration of a crime boss seated in an armchair, large red eyes behind him" },
  { src: "/images/characters/f134b1b8dad08a2c88301d36eb0949ab.webp", code: "16", ratio: "735 / 1122", note: "Issue zero. Found in his cell.", alt: "Retro comic cover with the Joker grinning and the words Welcome to a world without rules" },
];

export const evidenceBanner: Art = { src: "/images/characters/107eb52684123b00ac25fffc4f03d779.webp", pos: "55% 50%" };
export const evidenceNewspaper = { src: "/images/characters/de61fcd716f6711aa80d1349877aa84f.webp", alt: "Newspaper front page from The Gotham Times reading Batfreak belongs in Arkham" };
export const evidenceCctv = { src: "/images/characters/c6c1a2b60e0f3c29f758c294b56fe2c1.gif", still: "/images/characters/a62aeca80772e5e595605080cbd5c0c7.webp", alt: "Pixel-art security footage of a police car chase at night" };
export const evidenceSkyline = "/images/characters/961c515b4ae6b54ac40f4312340611a4.webp";
