import { useEffect, useState } from "react";

// While the shell (App.js) is switching sites, <html> carries
// data-site-entering. The incoming site paints its first frame straight away
// but holds back heavy work (WebGL scenes, canvas loops, scroll effects, its
// intro) until the circle reveal has finished, so the reveal stays smooth.
export const isSettling = () =>
  typeof document !== "undefined" && document.documentElement.hasAttribute("data-site-entering");

// Runs fn now, or once the switch has finished. Returns a cancel function.
export function whenSettled(fn) {
  if (!isSettling()) { fn(); return () => {}; }
  let cancelled = false;
  const run = () => { if (!cancelled) { cancelled = true; fn(); } };
  window.addEventListener("site:settled", run, { once: true });
  return () => { cancelled = true; window.removeEventListener("site:settled", run); };
}

// false while the site is being revealed, true from then on.
export function useSettled() {
  const [settled, setSettled] = useState(() => !isSettling());
  useEffect(() => (settled ? undefined : whenSettled(() => setSettled(true))), [settled]);
  return settled;
}
