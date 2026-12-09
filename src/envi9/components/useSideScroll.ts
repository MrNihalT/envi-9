import { useEffect, useRef, useState } from "react";

/**
 * State and stepping for a native sideways scroller whose items are `li` elements: whether it can scroll,
 * whether it is at either end, and which item is first in view. `step` moves one item along, instantly for
 * reduced-motion visitors. Used by the homepage crew deck and the /comic line-up.
 */
export function useSideScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState({ scrollable: false, start: true, end: false, index: 0, count: 0 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const items = [...node.querySelectorAll("li")];
      const max = node.scrollWidth - node.clientWidth;
      const left = node.getBoundingClientRect().left;
      const index = Math.max(0, items.findIndex(item => item.getBoundingClientRect().right - left > 8));
      setState({ scrollable: max > 1, start: node.scrollLeft <= 1, end: node.scrollLeft >= max - 1, index: node.scrollLeft >= max - 1 ? items.length - 1 : index, count: items.length });
    };
    // Browsers only scroll a focused element into view when it is fully hidden; a half-visible card would keep
    // its link clipped at the edge. Bring the whole card in whenever focus lands inside it.
    const reveal = (event: FocusEvent) => {
      const item = (event.target as Element).closest("li");
      if (!item || !node.contains(item)) return;
      const box = node.getBoundingClientRect(), card = item.getBoundingClientRect(), pad = 8;
      const by = card.right > box.right ? card.right - box.right + pad : card.left < box.left ? card.left - box.left - pad : 0;
      if (by) node.scrollBy({ left: by, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    update();
    node.addEventListener("scroll", update, { passive: true });
    node.addEventListener("focusin", reveal);
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => { node.removeEventListener("scroll", update); node.removeEventListener("focusin", reveal); observer.disconnect(); };
  }, []);

  const step = (direction: 1 | -1) => {
    const node = ref.current;
    const item = node?.querySelector("li");
    if (!node || !item) return;
    const gap = parseFloat(getComputedStyle(item.parentElement!).columnGap) || 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * (item.getBoundingClientRect().width + gap), behavior: reduced ? "auto" : "smooth" });
  };

  return { ref, state, step };
}
