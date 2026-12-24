/// <reference types="vite/client" />
/**
 * Certificate cards (game-over card, /card/:cardId verify page). Off unless VITE_ENABLE_CARDS is "true", so nothing
 * links to a verify page before the scoreboard serves GET /api/cards/:cardId.
 */
export const CARDS_ENABLED = import.meta.env.VITE_ENABLE_CARDS === "true";
