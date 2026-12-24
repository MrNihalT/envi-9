import { useCallback, useEffect, useRef, useState } from "react";
import { getCard, type CardData } from "../api";
import { describeCardError } from "../messages";
import { isCardId } from "./links";

export type CardState = { kind: "loading" } | { kind: "ok"; card: CardData } | { kind: "notfound" } | { kind: "error"; message: string };

/**
 * Loads one certificate from the scoreboard. The card is always redrawn from this response: never from the URL,
 * a query string or storage. A string that can't be a card ID is "not found" without asking the server.
 */
export function useCard(cardId: string | null) {
  const [state, setState] = useState<CardState>(() => (cardId && isCardId(cardId) ? { kind: "loading" } : { kind: "notfound" }));
  const request = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    request.current?.abort();
    if (!cardId || !isCardId(cardId)) {
      setState({ kind: "notfound" });
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setState({ kind: "loading" });
    try {
      const card = await getCard(cardId, controller.signal);
      if (!controller.signal.aborted) setState({ kind: "ok", card });
    } catch (error) {
      if (!controller.signal.aborted) setState(describeCardError(error));
    }
  }, [cardId]);

  useEffect(() => {
    void load();
    const active = request;
    return () => active.current?.abort();
  }, [load]);

  return { state, retry: load };
}
