import qrcode from "qrcode-generator";

/** Every card's QR code and share link point here. The page redraws the card from ENVI's records. */
export const CARD_VERIFY_ORIGIN = "https://envifest.in";

/** Card IDs are random letters and digits from the scoreboard. Anything else can't be a real card. */
export const isCardId = (value: string) => /^[A-Za-z0-9]{8,64}$/.test(value);

export const cardVerifyUrl = (cardId: string) => `${CARD_VERIFY_ORIGIN}/card/${encodeURIComponent(cardId)}`;
/** The short form printed on the card. */
export const cardDisplayUrl = (cardId: string) => `envifest.in/card/${cardId}`;

/** The game every certificate challenges people to play. In-site link, so it works on any host. */
export const GAME_PATH = "/mad-shot";
export const gameUrl = () => `${CARD_VERIFY_ORIGIN}${GAME_PATH}`;

/** What "Challenge a friend" sends: neutral wording, since the sender may or may not be the card's owner. */
export const challengeText = (playerName: string, score: number, cardId: string) =>
  `${playerName} scored ${score.toLocaleString("en-IN")} in Mad Shot at ENVI 9. Think you can beat it? Play: ${gameUrl()} · Verified card: ${cardVerifyUrl(cardId)}`;

/** What Share (and WhatsApp) sends. */
export const shareText = (score: number, cardId: string) =>
  `My ENVI 9 score: ${score.toLocaleString("en-IN")}. Verify: ${cardVerifyUrl(cardId)}`;

/** The card ID from a /card/<id> path, or null. */
export function cardIdFromPath(pathname: string) {
  const match = /^\/card\/([^/?#]+)\/?$/.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export type QrMatrix = { size: number; dark: (x: number, y: number) => boolean };

/** A real QR code for the card's verify URL. Error correction M keeps it at 29 × 29 modules. */
export function cardQr(cardId: string): QrMatrix {
  const code = qrcode(0, "M");
  code.addData(cardVerifyUrl(cardId), "Byte");
  code.make();
  const size = code.getModuleCount();
  return { size, dark: (x, y) => code.isDark(y, x) };
}

/** One SVG path for the dark modules (one sub-path per module), in module units. */
export function qrPath(matrix: QrMatrix) {
  let d = "";
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) if (matrix.dark(x, y)) d += `M${x} ${y}h1v1h-1z`;
  }
  return d;
}
