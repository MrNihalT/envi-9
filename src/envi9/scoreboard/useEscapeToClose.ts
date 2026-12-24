import { useEffect, useRef } from "react";

/**
 * Escape closes the open dialog, wherever focus happens to be. Safari doesn't focus buttons on click, so focus can sit
 * outside the dialog; catching the key on the window (capture phase) keeps it from reaching the game, where Escape exits.
 */
export function useEscapeToClose(onClose: () => void) {
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      latest.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
}
