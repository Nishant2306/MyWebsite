import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isSettling, whenSettled } from "./settle";

// The corner button that switches between the two sites. It rests as a round
// icon and opens into a pill showing its label:
//   mouse:    opens on hover, a click switches straight away
//   touch:    a tap opens it first, then the switch starts
//   keyboard: opens on focus, Enter switches
// On the incoming site it arrives open and then closes with a small pop.

// A damped spring sampled into a CSS linear() curve: a slight overshoot that
// settles, the feel of an iOS control. Computed once.
function springCurve(stiffness = 260, damping = 21) {
  let x = 0, v = 0;
  const dt = 1 / 1000, samples = [0];
  let t = 0;
  while (t < 2) {
    v += (stiffness * (1 - x) - damping * v) * dt;
    x += v * dt;
    t += dt;
    if (Math.round(t * 1000) % 15 === 0) samples.push(x);
    if (t > 0.25 && Math.abs(1 - x) < 0.001 && Math.abs(v) < 0.01) break;
  }
  samples.push(1);
  return { easing: `linear(${samples.map((s) => +s.toFixed(4)).join(", ")})`, ms: Math.round(t * 1000) };
}
const SPRING = springCurve();
const CLOSE_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const SIZE = 38;

export default function SiteSwitchButton({ label, ariaLabel, icon, onActivate, isMobile, colors, font }) {
  const btnRef = useRef(null);
  const labelRef = useRef(null);
  const hovering = useRef(false);
  const busy = useRef(false);
  // Arrives open when it is the new site's button during a switch.
  const [open, setOpen] = useState(() => isSettling());
  const [pressed, setPressed] = useState(false);
  const [labelW, setLabelW] = useState(0);
  // No transitions until the label is measured, so an arriving pill shows up
  // already open instead of growing from the icon.
  const [ready, setReady] = useState(false);
  const [reduce] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Measure the label so the pill opens to exactly its width.
  useLayoutEffect(() => {
    const measure = () => labelRef.current && setLabelW(labelRef.current.offsetWidth);
    measure();
    if (document.fonts) document.fonts.ready.then(measure);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setReady(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [label, font]);

  // After a switch: stay open while the circle lands, then close.
  useEffect(() => {
    if (!open) return undefined;
    let t = 0;
    const cancel = whenSettled(() => {
      t = setTimeout(() => {
        const el = btnRef.current;
        // The mouse may still rest on it after clicking the old site's button.
        if (el && el.matches(":hover") && window.matchMedia("(hover: hover)").matches) hovering.current = true;
        if (!hovering.current && !busy.current) setOpen(false);
      }, 700);
    });
    return () => { cancel(); clearTimeout(t); };
    // Only for the first, arriving state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A small bubble pop as it closes back to the icon.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open && !reduce && btnRef.current && btnRef.current.animate) {
      btnRef.current.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.09)", offset: 0.55 }, { transform: "scale(1)" }],
        { duration: 360, delay: 200, easing: "ease-out" },
      );
    }
    wasOpen.current = open;
  }, [open, reduce]);

  const activate = useCallback((origin) => {
    if (busy.current) return;
    busy.current = true;
    setTimeout(() => { busy.current = false; }, 4000);
    onActivate(origin);
  }, [onActivate]);

  const onClick = (e) => {
    const origin = e.clientX || e.clientY ? { clientX: e.clientX, clientY: e.clientY } : undefined;
    if (open || reduce) { activate(origin); return; }
    // Touch: open the pill first, then switch once it has popped open.
    setOpen(true);
    busy.current = true;
    setTimeout(() => { busy.current = false; activate(origin); }, Math.min(SPRING.ms, 420));
  };

  const width = open ? SIZE + labelW + 14 : SIZE;
  const lit = open && !isMobile;
  return (
    <button
      ref={btnRef}
      data-site-switch
      className="site-switch"
      aria-label={ariaLabel}
      title={label}
      onClick={onClick}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { hovering.current = true; setOpen(true); } }}
      onPointerLeave={(e) => {
        setPressed(false);
        if (e.pointerType === "mouse") { hovering.current = false; if (!busy.current) setOpen(false); }
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOpen(true); }}
      onBlur={() => { if (!hovering.current && !busy.current) setOpen(false); }}
      style={{
        "--switch-accent": colors.accent,
        position: "fixed",
        left: isMobile ? "14px" : "20px",
        bottom: isMobile ? "14px" : "20px",
        zIndex: 120,
        width: `${width}px`, height: `${SIZE}px`, padding: 0,
        borderRadius: `${SIZE / 2}px`,
        border: `1px solid ${lit ? `${colors.accent}60` : colors.border}`,
        background: colors.bg,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        color: lit ? colors.accent : colors.text,
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "flex-start",
        overflow: "hidden",
        fontFamily: font, fontWeight: 500, whiteSpace: "nowrap",
        transform: pressed ? "scale(0.94)" : "scale(1)",
        transition: reduce || !ready ? "none" : [
          open ? `width ${SPRING.ms}ms ${SPRING.easing}` : `width 300ms ${CLOSE_EASE}`,
          pressed ? "transform 120ms ease-out" : `transform ${SPRING.ms}ms ${SPRING.easing}`,
          "color 200ms ease, border-color 200ms ease",
        ].join(", "),
      }}
    >
      <span aria-hidden="true" style={{
        flex: `0 0 ${SIZE - 2}px`, height: "100%",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px",
      }}>{icon}</span>
      <span ref={labelRef} aria-hidden="true" style={{
        fontSize: "13px", paddingRight: "2px",
        opacity: open ? 1 : 0,
        transform: open ? "none" : "translateX(-6px)",
        transition: reduce || !ready ? "none" : open
          ? "opacity 220ms ease 90ms, transform 320ms cubic-bezier(0.23, 1, 0.32, 1) 60ms"
          : "opacity 120ms ease, transform 160ms ease",
      }}>{label}</span>
      <style>{`
        .site-switch { -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
        .site-switch:focus { outline: none; }
        .site-switch:focus-visible { outline: 2px solid var(--switch-accent); outline-offset: 3px; }
      `}</style>
    </button>
  );
}
