import { useEffect, useState } from "react";

// Work that nobody can see still slows a page down, so looping animations rest
// while they are out of view and carry on from the same point afterwards.
export function useOnScreen(ref, margin = "100px 0px") {
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!ref.current) return undefined;
    const io = new IntersectionObserver((entries) => setOn(entries[entries.length - 1].isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return on;
}

// The signature's ink is CSS (paused by the [data-resting] rule) and its pen tip
// is SVG, with a clock of its own that is matched to the ink's on the way back.
export function useSignatureRest(svgRef, pathRefs) {
  const on = useOnScreen(svgRef);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !svg.pauseAnimations) return;
    if (!on) { svg.pauseAnimations(); return; }
    svg.unpauseAnimations();
    const path = pathRefs.current[0], ink = path && path.getAnimations ? path.getAnimations()[0] : null;
    if (ink && ink.currentTime != null) svg.setCurrentTime(ink.currentTime / 1000);
  }, [on, svgRef, pathRefs]);
  return on;
}
