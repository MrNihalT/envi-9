/**
 * The verify page's phone deck: the seven facts laid out as playing cards on an even grid.
 * Each visit deals one layout at random. Every layout tiles its grid exactly (no holes), and every row is one card
 * tall, so the gaps between rows and columns are all equal. A card's shape comes from its area in the layout,
 * and its art is chosen to suit that shape: portraits for upright cards, landscapes for the wide ones.
 */

/** Fact keys as one-letter area names: player, college, score, rank now, rank when issued, issued, card code. */
export const AREA = { player: "p", college: "c", score: "s", now: "n", "issued-rank": "r", issued: "d", code: "k" } as const;
export type FactKey = keyof typeof AREA;

/** Four columns (phones from 360 px). Each string is a row. */
const LAYOUTS_4 = [
  ["p c c s", "n r d k"],
  ["c c p s", "c c n r", "d d k k"],
  ["s s p n", "s s c c", "r d k k"],
  ["p c c s", "p n r s", "d d k k"],
  ["c c c c", "p s n r", "d d k k"],
  ["p p s s", "c c s s", "n r d k"],
];
/** Three columns (the narrowest phones). */
const LAYOUTS_3 = [
  ["p c c", "s n r", "d d k"],
  ["c c s", "p n s", "r d k"],
  ["c c c", "p s n", "r d k"],
];

/** single (1×1), wide (2×1), full (3+×1), tall (1×2), big (2×2). */
export type Shape = "single" | "wide" | "full" | "tall" | "big";

/** Upright art (640 px tall copies). The upright Two-Face crop is left out: it repeats the wide Two-Face. */
const PORTRAITS = [
  "/images/characters/web/2b81b8ac750b8035bb7d7b0206810666.webp",
  "/images/characters/web/5d62141798a8e2bf3171e97a97822018.webp",
  "/images/characters/web/608196c11a367938fa092fde9b0261aa.webp",
  "/images/characters/web/67de6b2160578913123fe5158a73ed08.webp",
  "/images/characters/web/6a5fd710816d627c37936abc40f519c6.webp",
  "/images/characters/web/6e8303966381ad3cb7148aab99b2fe5f.webp",
  "/images/characters/web/a5ec786205f78e42b975d0bf1c5e19ca.webp",
  "/images/characters/web/aef1f6085a35f0672f5d581abbb7b1fb.webp",
  "/images/characters/web/be47cff5b788e035b3bdbb3789f659b2.webp",
  "/images/characters/web/constantine-web.webp",
  "/images/characters/web/harley.webp",
  "/images/characters/web/joker-dc.webp",
  "/images/characters/web/penguin.webp",
  "/images/characters/web/quinn.webp",
  "/images/characters/web/riddler.webp",
  "/images/characters/web/scarecrowDarKnight.webp",
];
/** Landscape art (720 / 640 px wide copies). The night skyline is left out: too dark to read as a card. */
const LANDSCAPES = [
  "/images/characters/web/scarecrowArkhamAsylum-wide.webp",
  "/images/characters/web/twoface-wide.webp",
  "/images/characters/web/bane.webp",
  "/images/characters/web/91cdea15909852d260ed66ffb2faf109.webp",
  "/images/characters/web/scarecrow.webp",
];
/** The laughing panel is 3 : 1, made for a card that runs the full width of the deck. */
const PANORAMA = "/images/characters/web/107eb52684123b00ac25fffc4f03d779.webp";

/** Every image file the deck can show (for the asset test). */
export const DECK_ART = [...PORTRAITS, ...LANDSCAPES, PANORAMA];

function shuffle<T>(items: T[], random: () => number) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export type Deal = { layout4: string[]; layout3: string[]; portraits: string[]; landscapes: string[] };

/** One deal per visit: a layout for each grid width, and the art in a random order. */
export function dealDeck(random: () => number = Math.random): Deal {
  return {
    layout4: LAYOUTS_4[Math.floor(random() * LAYOUTS_4.length)],
    layout3: LAYOUTS_3[Math.floor(random() * LAYOUTS_3.length)],
    portraits: shuffle(PORTRAITS, random),
    landscapes: shuffle(LANDSCAPES, random),
  };
}

/** The shape of each area in a layout, from how many columns and rows it spans. */
export function shapesOf(layout: string[]) {
  const rows = layout.map((row) => row.trim().split(/\s+/));
  const shapes: Record<string, Shape> = {};
  for (const name of new Set(rows.flat())) {
    if (name === ".") continue;
    const inRows = rows.filter((row) => row.includes(name));
    const width = Math.max(...inRows.map((row) => row.filter((cell) => cell === name).length));
    const height = inRows.length;
    shapes[name] = height >= 2 ? (width >= 2 ? "big" : "tall") : width >= 3 ? "full" : width === 2 ? "wide" : "single";
  }
  return shapes;
}

/** `grid-template-areas` for a layout; a fact that is missing leaves its cell empty. */
export const areasOf = (layout: string[], present: Set<string>) =>
  layout.map((row) => `"${row.trim().split(/\s+/).map((cell) => (present.has(cell) ? cell : ".")).join(" ")}"`).join(" ");

/** Art for each fact in a layout: upright cards take portraits, wide ones landscapes, never the same image twice. */
export function artFor(layout: string[], deal: Deal) {
  const shapes = shapesOf(layout);
  const art: Record<string, string> = {};
  // The laughing panel goes on a full-width card when there is one, and joins the wide cards' art otherwise.
  const hasFull = Object.values(shapes).includes("full");
  const landscapes = hasFull ? deal.landscapes : [...deal.landscapes, PANORAMA];
  let portrait = 0;
  let landscape = 0;
  for (const [name, shape] of Object.entries(shapes)) {
    if (shape === "full") art[name] = PANORAMA;
    else if (shape === "wide") art[name] = landscapes[landscape++ % landscapes.length];
    else art[name] = deal.portraits[portrait++ % deal.portraits.length];
  }
  return { shapes, art };
}

export const LAYOUT_COUNT = { four: LAYOUTS_4.length, three: LAYOUTS_3.length };
export const ALL_LAYOUTS = { four: LAYOUTS_4, three: LAYOUTS_3 };
