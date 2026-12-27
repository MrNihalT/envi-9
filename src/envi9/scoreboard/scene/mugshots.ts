/**
 * Portraits for the leaderboard cards and the calling card: 640 px WebP copies in public/envi9/images/characters/web. To add one, put a
 * 640 px WebP copy there (original in design-source/) and its path here.
 */
export const MUGSHOTS = [
  "/images/characters/web/2b81b8ac750b8035bb7d7b0206810666.webp",
  "/images/characters/web/5d62141798a8e2bf3171e97a97822018.webp",
  "/images/characters/web/608196c11a367938fa092fde9b0261aa.webp",
  "/images/characters/web/67de6b2160578913123fe5158a73ed08.webp",
  "/images/characters/web/6a5fd710816d627c37936abc40f519c6.webp",
  "/images/characters/web/6e8303966381ad3cb7148aab99b2fe5f.webp",
  "/images/characters/web/a5ec786205f78e42b975d0bf1c5e19ca.webp",
  "/images/characters/web/aef1f6085a35f0672f5d581abbb7b1fb.webp",
  "/images/characters/web/bane.webp",
  "/images/characters/web/be47cff5b788e035b3bdbb3789f659b2.webp",
  "/images/characters/web/cf970494bd582b1de42a6a5b20cab946.webp",
  "/images/characters/web/constantine-web.webp",
  "/images/characters/web/harley.webp",
  "/images/characters/web/joker-dc.webp",
  "/images/characters/web/penguin.webp",
  "/images/characters/web/quinn.webp",
  "/images/characters/web/riddler.webp",
  "/images/characters/web/scarecrow.webp",
  "/images/characters/web/scarecrowArkhamAsylum.webp",
  "/images/characters/web/scarecrowDarKnight.webp",
  "/images/characters/web/twoface.webp",
] as const;

/** A different portrait for each card, drawn fresh each time the board is opened. */
export function pickMugshots(count: number, random: () => number = Math.random): string[] {
  const pool: string[] = [...MUGSHOTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Where the face sits, for the calling card's square crop: object-position x and y (%), then an optional zoom. */
const FOCUS: Record<string, readonly [number, number, number?]> = {
  "2b81b8ac750b8035bb7d7b0206810666": [0, 50, 1.35],
  "5d62141798a8e2bf3171e97a97822018": [55, 0, 1.3],
  "608196c11a367938fa092fde9b0261aa": [50, 9],
  "67de6b2160578913123fe5158a73ed08": [50, 14],
  "6a5fd710816d627c37936abc40f519c6": [50, 30],
  "6e8303966381ad3cb7148aab99b2fe5f": [50, 34],
  a5ec786205f78e42b975d0bf1c5e19ca: [60, 20],
  aef1f6085a35f0672f5d581abbb7b1fb: [50, 12],
  bane: [46, 50],
  be47cff5b788e035b3bdbb3789f659b2: [50, 18],
  "constantine-web": [50, 34, 1.3],
  harley: [50, 23],
  "joker-dc": [50, 30],
  penguin: [50, 0],
  quinn: [50, 46],
  riddler: [50, 0],
  scarecrowDarKnight: [50, 8],
  twoface: [50, 5],
};
export function portraitFocus(src: string) {
  const [x, y, zoom = 1] = FOCUS[src.slice(src.lastIndexOf("/") + 1, -".webp".length)] ?? [50, 50];
  return { x, y, zoom };
}

/** A random item from the list, never the one this device got last time. */
function pickFresh(list: readonly string[], key: string, random: () => number): string {
  let last: string | null = null;
  try {
    last = localStorage.getItem(key);
  } catch {
    /* Storage is blocked: any item will do. */
  }
  const fresh = list.filter((item) => item !== last);
  const pick = fresh[Math.floor(random() * fresh.length)];
  try {
    localStorage.setItem(key, pick);
  } catch {
    /* The next pick may repeat this one. */
  }
  return pick;
}

/** One portrait for a calling card. */
export const pickCallingCardArt = (random: () => number = Math.random) => pickFresh(MUGSHOTS, "envi9-calling-card-art", random);

/** The pictures pressed into the calling card's wax seal. */
export const SEALS: readonly string[] = [1, 2, 3].map((n) => `/images/seals/seal${n}.webp`);
export const pickSeal = (random: () => number = Math.random) => pickFresh(SEALS, "envi9-calling-card-seal", random);
