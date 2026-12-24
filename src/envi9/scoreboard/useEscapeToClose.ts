import { useEffect, useRef } from "react";

/** Open dialogs, oldest first. Escape closes only the newest, e.g. the card window over the leaderboard. */
const stack: Array<{ current: () => void }> = [];

function onKey(event: KeyboardEvent) {
  const top = stack[stack.length - 1];
  if (event.key !== "Escape" || !top) return;
  event.preventDefault();
  event.stopPropagation();
  top.current();
}

/**
 * Escape closes the open dialog, wherever focus happens to be. Safari doesn't focus buttons on click, so focus can sit
 * outside the dialog; catching the key on the window (capture phase) keeps it from reaching the game, where Escape exits.
 */
export function useEscapeToClose(onClose: () => void) {
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => {
    const entry = latest;
    stack.push(entry);
    if (stack.length === 1) window.addEventListener("keydown", onKey, true);
    return () => {
      stack.splice(stack.lastIndexOf(entry), 1);
      if (stack.length === 0) window.removeEventListener("keydown", onKey, true);
    };
  }, []);
}
