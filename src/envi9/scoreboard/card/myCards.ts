import type { LeaderboardEntry, ScoreResult } from "../types";
import { isCardId } from "./links.ts";

/**
 * Certificates issued on this device, so a player can reopen their own card from the leaderboard later.
 * Only what the leaderboard already shows publicly is kept (name, college, score) plus the card ID, which is a public
 * verify link anyway. Never the phone number. Another device, or a cleared browser, simply has no saved cards.
 */
const KEY = "envi9-mad-shot-cards";
const LIMIT = 12;

export type SavedCard = { cardId: string; playerName: string; college: string; score: number };

const isSavedCard = (value: unknown): value is SavedCard => {
  if (!value || typeof value !== "object") return false;
  const card = value as Record<string, unknown>;
  return (
    typeof card.cardId === "string" &&
    isCardId(card.cardId) &&
    typeof card.playerName === "string" &&
    typeof card.college === "string" &&
    typeof card.score === "number"
  );
};

export function loadMyCards(): SavedCard[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isSavedCard) : [];
  } catch {
    return []; // storage blocked or edited by hand
  }
}

/** Keeps the newest cards first; the same card is never stored twice. */
export function rememberCard(result: ScoreResult) {
  if (!result.cardId || !isCardId(result.cardId)) return;
  const card: SavedCard = { cardId: result.cardId, playerName: result.playerName, college: result.college, score: result.score };
  try {
    const rest = loadMyCards().filter((saved) => saved.cardId !== card.cardId);
    localStorage.setItem(KEY, JSON.stringify([card, ...rest].slice(0, LIMIT)));
  } catch {
    /* storage may be blocked: the card is still shown after this submit */
  }
}

const same = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/** The card behind a leaderboard place, if this device issued it: same player, same college, same score. */
export function findMyCard(entry: Pick<LeaderboardEntry, "playerName" | "college" | "score">, cards: SavedCard[]) {
  return cards.find((card) => card.score === entry.score && same(card.playerName, entry.playerName) && same(card.college, entry.college))?.cardId ?? null;
}
