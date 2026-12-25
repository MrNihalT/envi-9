/**
 * Small character cards (150×200 WebP) in public/envi9/images/footer/cards, cut from the art in
 * public/envi9/images/characters and named by the first 12 characters of the source file. Ordered so neighbouring
 * cards rarely show the same character. Used by the comic footer's crew cards and the certificate check page.
 */
export const ROGUE_CARDS = [
  "/images/footer/cards/harley.webp",
  "/images/footer/cards/0bff5e1d739f.webp",
  "/images/footer/cards/riddler.webp",
  "/images/footer/cards/5d62141798a8.webp",
  "/images/footer/cards/scarecrow.webp",
  "/images/footer/cards/608196c11a36.webp",
  "/images/footer/cards/bane.webp",
  "/images/footer/cards/67de6b216057.webp",
  "/images/footer/cards/penguin.webp",
  "/images/footer/cards/6a5fd710816d.webp",
  "/images/footer/cards/twoface.webp",
  "/images/footer/cards/a5ec786205f7.webp",
  "/images/footer/cards/quinn.webp",
  "/images/footer/cards/aef1f6085a35.webp",
  "/images/footer/cards/scarecrowArk.webp",
  "/images/footer/cards/be47cff5b788.webp",
  "/images/footer/cards/constantine.webp",
  "/images/footer/cards/2b81b8ac750b.webp",
  "/images/footer/cards/scarecrowDar.webp",
] as const;

/** `count` different cards in random order. */
export function dealRogues(count: number, random: () => number = Math.random): string[] {
  const pool: string[] = [...ROGUE_CARDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
