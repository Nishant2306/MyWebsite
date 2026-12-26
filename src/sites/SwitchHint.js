import { useEffect, useRef, useState } from "react";
import { whenSettled } from "./settle";

// A small note above the corner switch button, pointing at it.
//   auto:     show it once by itself, `delay` ms after the page lands
//   autoHide: ms before that showing ends (paused while the mouse is on it)
//   onHover:  also show it while the button is pointed at or keyboard-focused
//   action:   optional button label that closes it; without one, a tap on the
//             note closes it
const FADE = 180;

export default function SwitchHint({ title, detail, action, auto = true, onDone, delay = 1400, autoHide = 0, onHover = false, isMobile, font, colors, animate = true }) {
  const [landed, setLanded] = useState(false);
  const [pointed, setPointed] = useState(false); // the switch button is hovered or focused
  const [held, setHeld] = useState(false);       // the mouse is on the note itself
  const [present, setPresent] = useState(false); // stays mounted while it fades out
  const leave = useRef(0);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  const showing = auto && landed;
  const shown = showing || pointed || held;

  useEffect(() => {
    if (!auto) return undefined;
    let id = 0;
    const cancel = whenSettled(() => { id = setTimeout(() => setLanded(true), delay); });
    return () => { cancel(); clearTimeout(id); };
  }, [auto, delay]);

  useEffect(() => {
    if (!showing || held || pointed || !autoHide) return undefined;
    const id = setTimeout(() => done.current(), autoHide);
    return () => clearTimeout(id);
  }, [showing, held, pointed, autoHide]);

  // A short grace period lets the mouse travel from the button to the note.
  const open = () => { clearTimeout(leave.current); setPointed(true); };
  const closeSoon = () => { clearTimeout(leave.current); leave.current = setTimeout(() => setPointed(false), 160); };
  useEffect(() => {
    const btn = onHover && document.querySelector("[data-site-switch]");
    if (!btn) return undefined;
    const enter = (e) => { if (e.pointerType === "mouse") open(); };
    const exit = (e) => { if (e.pointerType === "mouse") closeSoon(); };
    const focus = () => { if (btn.matches(":focus-visible")) open(); };
    btn.addEventListener("pointerenter", enter);
    btn.addEventListener("pointerleave", exit);
    btn.addEventListener("focus", focus);
    btn.addEventListener("blur", closeSoon);
    return () => {
      clearTimeout(leave.current);
      btn.removeEventListener("pointerenter", enter);
      btn.removeEventListener("pointerleave", exit);
      btn.removeEventListener("focus", focus);
      btn.removeEventListener("blur", closeSoon);
    };
  }, [onHover]);

  const close = () => {
    clearTimeout(leave.current);
    setPointed(false);
    setHeld(false);
    if (showing) done.current();
  };
  useEffect(() => {
    if (!shown) return undefined;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (shown) { setPresent(true); return undefined; }
    const id = setTimeout(() => setPresent(false), FADE);
    return () => clearTimeout(id);
  }, [shown]);

  return (
    <div role="status">
      {(shown || present) && (
        <div
          className="switch-hint"
          data-cursor-target
          onClick={action ? undefined : close}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setHeld(true); }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") { setHeld(false); if (!showing) { open(); closeSoon(); } } }}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          style={{
            "--hint-accent": colors.accent,
            position: "fixed", zIndex: 121,
            left: isMobile ? "14px" : "20px", bottom: isMobile ? "62px" : "66px",
            width: isMobile ? "calc(100vw - 28px)" : "320px", boxSizing: "border-box",
            padding: "12px 16px",
            background: colors.bg,
            border: `1px solid ${colors.border}`, borderRadius: "14px",
            boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
            fontFamily: font,
            opacity: shown ? 1 : 0,
            pointerEvents: shown ? "auto" : "none",
            transition: animate ? `opacity ${FADE}ms ease` : "none",
            animation: animate ? "switchHintIn 280ms cubic-bezier(0.23, 1, 0.32, 1)" : "none",
          }}
        >
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.55, fontWeight: 500, color: colors.text }}>{title}</p>
          <p style={{ margin: "2px 0 0", fontSize: "14px", lineHeight: 1.55, color: colors.muted }}>{detail}</p>
          {action && (
            <button type="button" onClick={close} style={{
              marginTop: "10px", minHeight: isMobile ? "44px" : "34px", padding: "0 14px",
              borderRadius: "8px", cursor: "pointer",
              fontFamily: "inherit", fontSize: "13px", fontWeight: 500,
              background: "transparent", border: `1px solid ${colors.border}`, color: colors.text,
            }}>{action}</button>
          )}
          <span aria-hidden="true" style={{
            position: "absolute", left: "14px", bottom: "-6px", width: "10px", height: "10px",
            background: colors.bg,
            borderRight: `1px solid ${colors.border}`, borderBottom: `1px solid ${colors.border}`,
            transform: "rotate(45deg)",
          }} />
          <style>{`
            @keyframes switchHintIn { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: none; } }
            .switch-hint { transform-origin: 20px 100%; }
            .switch-hint button { transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1); }
            .switch-hint button:active { transform: scale(0.97); }
            .switch-hint button:focus-visible { outline: 2px solid var(--hint-accent); outline-offset: 2px; }
          `}</style>
        </div>
      )}
    </div>
  );
}
