import { useRef, useSyncExternalStore } from "react";

/** A value that lives outside React. Components name the fields they show and re-render only when one of those changes. */
export function createStore<T extends object>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) { value = next; listeners.forEach(listener => listener()); },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
export type Store<T extends object> = ReturnType<typeof createStore<T>>;

export function useFields<T extends object, K extends keyof T>(store: Store<T>, ...keys: K[]): Pick<T, K> {
  const last = useRef<Pick<T, K> | null>(null);
  return useSyncExternalStore(store.subscribe, () => {
    const now = store.get();
    if (last.current && keys.every(key => Object.is(last.current![key], now[key]))) return last.current;
    return last.current = Object.fromEntries(keys.map(key => [key, now[key]])) as Pick<T, K>;
  });
}
