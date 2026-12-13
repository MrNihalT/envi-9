/**
 * Open/close signal for the hidden "Joker's Last Laugh" game. Free of Three.js so the 3D scene and the
 * main bundle can share it while the game itself loads lazily.
 */
export const OPEN_GAME_EVENT = "envi9-open-joker-game";

/** Set on <html> while the game is open; the asylum scene skips rendering then. */
export const GAME_OPEN_FLAG = "envi9Game";

export const openJokerGame = () => window.dispatchEvent(new Event(OPEN_GAME_EVENT));

export const isJokerGameOpen = () => document.documentElement.dataset[GAME_OPEN_FLAG] === "open";
