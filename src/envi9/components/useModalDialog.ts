import { useLayoutEffect, useRef } from "react";
import { useLenis } from "lenis/react";

/** Mount with an open native dialog so the browser keeps focus inside it. */
export function useModalDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [lenis]);

  return ref;
}
