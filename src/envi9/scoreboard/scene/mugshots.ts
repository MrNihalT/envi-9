/**
 * Portraits for the leaderboard cards: 640 px WebP copies in public/envi9/images/characters/web. To add one, put a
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
