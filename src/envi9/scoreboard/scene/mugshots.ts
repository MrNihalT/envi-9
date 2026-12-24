/**
 * Portraits for the leaderboard cards: web copies (640 px, WebP) of the images in public/envi9/mugshots, served from
 * /mugshots/web/. To add one, put the original in public/envi9/mugshots, a 640 px WebP copy in its web/ folder, and
 * the copy's file name here.
 */
export const MUGSHOTS = [
  "2b81b8ac750b8035bb7d7b0206810666.webp",
  "5d62141798a8e2bf3171e97a97822018.webp",
  "608196c11a367938fa092fde9b0261aa.webp",
  "67de6b2160578913123fe5158a73ed08.webp",
  "6a5fd710816d627c37936abc40f519c6.webp",
  "6e8303966381ad3cb7148aab99b2fe5f.webp",
  "a5ec786205f78e42b975d0bf1c5e19ca.webp",
  "aef1f6085a35f0672f5d581abbb7b1fb.webp",
  "bane.webp",
  "be47cff5b788e035b3bdbb3789f659b2.webp",
  "cf970494bd582b1de42a6a5b20cab946.webp",
  "constantine-web.webp",
  "harley.webp",
  "joker-dc.webp",
  "penguin.webp",
  "quinn.webp",
  "riddler.webp",
  "scarecrow.webp",
  "scarecrowArkhamAsylum.webp",
  "scarecrowDarKnight.webp",
  "twoface.webp",
] as const;

/** A different portrait for each card, drawn fresh each time the board is opened. */
export function pickMugshots(count: number, random: () => number = Math.random): string[] {
  const pool: string[] = [...MUGSHOTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).map((name) => `/mugshots/web/${name}`);
}
