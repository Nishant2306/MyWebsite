import { useEffect, useRef, useState } from "react";

// The original site's mouse: a dot inside four corner brackets that lock onto
// whatever it points at (a button first, otherwise the card or tag around it),
// trailing a fading line of ink like the signature. Mouse users only; touch,
// reduced motion and forced colours keep the system cursor, and text fields keep
// the normal text cursor. While the page loads, the html.bracket-rest cursor image
// in public/index.html shows the same shape.
const TARGETS = "a[href], button, [role='button'], summary, label[for], [data-cursor-target]";
const TEXT = "input, textarea, select, [contenteditable='true']";
const REST = 13;      // half the size of the brackets when nothing is targeted
const GAP = 7;        // space between a target and the brackets around it
const TRAIL_MS = 600;
const HOLD_MS = 90;   // stay on a target while crossing the gap to the next one
// How briskly the brackets close on a target, and how gently they come back to
// the mouse once they let go (a higher number is quicker).
const LOCK = 24, RELEASE = 9;

// In the header the glass already marks the section, so there the brackets fold
// away into a soft light behind the names.

// After a refresh the browser shows its own arrow, and won't say where the mouse
// is, until it moves. So the last position is kept across the refresh and the
// brackets wait there, around that arrow, until the first movement.
const SPOT_KEY = "bracketSpot";
const saveSpot = (p) => {
  try {
    if (p) sessionStorage.setItem(SPOT_KEY, JSON.stringify({ x: p.x, y: p.y, t: Date.now() }));
    else sessionStorage.removeItem(SPOT_KEY);
  } catch { /* storage blocked */ }
};
const takeSpot = () => {
  try {
    const s = JSON.parse(sessionStorage.getItem(SPOT_KEY));
    sessionStorage.removeItem(SPOT_KEY);
    const nav = performance.getEntriesByType("navigation")[0];
    const fresh = s && nav && nav.type === "reload" && Date.now() - s.t < 15000;
    return fresh && s.x < window.innerWidth && s.y < window.innerHeight ? { x: s.x, y: s.y } : null;
  } catch { return null; }
};
let spot = takeSpot(); // forgotten as soon as the real position is known

// On that first movement the browser's arrow vanishes at once. The same arrow is
// drawn in its place and melts into the dot, so one becomes the other.
const MORPH_MS = 1000;
const DOT = 2.8;
const ARROW = (() => {
  const pts = [[0, 0], [0, 16.5], [3.8, 12.9], [6.3, 18.6], [8.8, 17.5], [6.4, 11.9], [11.7, 11.9]];
  const sides = pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  const total = sides.reduce((n, s) => n + s.len, 0);
  const N = 96;
  // Evenly spaced points along the arrow, each paired with its place on the dot.
  return Array.from({ length: N }, (_, i) => {
    let d = (i / N) * total, k = 0;
    while (d > sides[k].len) d -= sides[k++].len;
    const { a, b, len } = sides[k], f = d / len, turn = -Math.PI * 0.75 - (i / N) * Math.PI * 2;
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dx: Math.cos(turn) * DOT, dy: Math.sin(turn) * DOT };
  });
})();
const MAC = /mac/i.test(navigator.platform || "");

const supported = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !window.matchMedia("(forced-colors: active)").matches;

export default function BracketCursor({ accent, halo }) {
  const [on] = useState(supported);
  const canvasRef = useRef(null);
  const colors = useRef({ accent, halo });
  useEffect(() => { colors.current = { accent, halo }; }, [accent, halo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas && canvas.getContext("2d");
    if (!ctx) return undefined;

    const root = document.documentElement;
    let w = 0, h = 0, raf = 0, last = 0;
    let p = null, target = null, overText = false, press = 0, held = false, recheck = false;
    let box = null, trail = [], leftAt = 0;
    let inNav = false, nav = 0, over = 0, checked = 0, drawn = "", lit = ""; // nav: 0 on the page, 1 in the header
    const glow = document.createElement("div");
    glow.setAttribute("aria-hidden", "true");
    glow.style.cssText = "position:absolute;left:0;top:0;width:80px;height:80px;z-index:-1;pointer-events:none;opacity:0";
    let key = null, follow = null, off = null, vel = null;
    root.classList.add("bracket-cursor");
    // The mouse already moved while the page was loading: carry on from there.
    // Otherwise the browser's arrow is still showing, and p, if there is one, is
    // only the remembered spot.
    const at = window.__mouseAt;
    let arrow = !at, waiting = false, morph = 0;

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * d; canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      drawn = "";
      wake();
    };

    const look = (el) => {
      overText = !!(el && el.closest && el.closest(TEXT));
      inNav = !!(el && el.closest && el.closest("header"));
      const next = (!overText && el && el.closest && el.closest(TARGETS)) || null;
      if (next || overText) { target = next; leftAt = 0; }
      else if (target && !leftAt) leftAt = performance.now();
    };

    // A card taller than the screen, or partly under the header, is bracketed
    // around the part that can be seen.
    const targetBox = () => {
      if (!target || !target.isConnected) return null;
      const r = target.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const g = GAP - press * 4;
      let x1 = r.left - g, y1 = r.top - g, x2 = r.right + g, y2 = r.bottom + g;
      if (target.closest("section")) {
        const bar = document.querySelector("header");
        x1 = Math.max(x1, 4); x2 = Math.min(x2, root.clientWidth - 4);
        y1 = Math.max(y1, (bar ? bar.getBoundingClientRect().bottom : 0) + 6);
        y2 = Math.min(y2, h - 6);
        if (y2 - y1 < 20) return null;
      }
      return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    };

    // The light in the header. Returns true while it is still changing.
    const drawLight = (c, dt) => {
      const onName = inNav && target && target.isConnected ? 1 : 0;
      over += (onName - over) * (1 - Math.exp(-dt / 90));
      const bar = document.querySelector("header");
      if (!bar) return false;
      if (glow.parentNode !== bar) bar.prepend(glow);
      const r = bar.getBoundingClientRect(), size = 26 + over * 12 - press * 6;
      glow.style.opacity = nav;
      glow.style.transform = `translate(${p.x - r.left - 40}px, ${p.y - r.top - 40}px) scale(${size / 40})`;
      if (lit !== c.accent) {
        lit = c.accent;
        glow.style.background = `radial-gradient(circle closest-side, ${c.accent}73, ${c.accent}33 45%, ${c.accent}00)`;
      }
      return Math.abs(onName - over) > 0.01;
    };

    const draw = (now) => {
      raf = 0;
      const dt = Math.min(50, now - (last || now - 16)); last = now;
      if (!p) { ctx.clearRect(0, 0, w, h); drawn = ""; last = 0; nav = 0; glow.style.opacity = 0; return; }
      // Finding what is under the mouse is slow, so not on every frame of a scroll.
      if (recheck && now - checked > 80) { recheck = false; checked = now; look(document.elementFromPoint(p.x, p.y)); }
      if (leftAt && now - leftAt > HOLD_MS) { target = null; leftAt = 0; }
      const c = colors.current;

      press += ((held ? 1 : 0) - press) * (1 - Math.exp(-dt / 45));
      nav += ((inNav ? 1 : 0) - nav) * (1 - Math.exp(-dt / 80));
      if (Math.abs((inNav ? 1 : 0) - nav) < 0.005) nav = inNav ? 1 : 0;
      const hit = inNav ? null : targetBox();
      const s = (REST - press * 4) * (1 - nav * 0.6);
      // While waiting, centre on the arrow's body rather than on its tip.
      const cx0 = p.x + (waiting ? 5 : 0), cy0 = p.y + (waiting ? 8 : 0);
      if (!box || !follow) follow = { x: cx0, y: cy0 };
      const f28 = 1 - Math.exp(-dt / 28);
      follow.x += (cx0 - follow.x) * f28; follow.y += (cy0 - follow.y) * f28;
      let moving = (nav > 0 && nav < 1) || Math.hypot(cx0 - follow.x, cy0 - follow.y) > 0.1;
      const to = hit || { x: follow.x - s, y: follow.y - s, w: s * 2, h: s * 2 };
      // The brackets are drawn as an offset from where they belong, and that offset
      // is a spring without bounce. They stay attached to a card that scrolls or to
      // a moving mouse, and always start and stop softly.
      const FIELDS = ["x", "y", "w", "h"], now0 = hit ? target : null;
      if (!box) { box = { ...to }; off = { x: 0, y: 0, w: 0, h: 0 }; vel = { ...off }; key = now0; }
      if (key !== now0) { key = now0; for (const f of FIELDS) off[f] = box[f] - to[f]; }
      const q = hit ? LOCK : RELEASE, sec = dt / 1000, decay = Math.exp(-q * sec);
      for (const f of FIELDS) {
        const a = vel[f] + q * off[f];
        off[f] = (off[f] + a * sec) * decay;
        vel[f] = (vel[f] - q * a * sec) * decay;
        if (Math.abs(off[f]) > 0.1 || Math.abs(vel[f]) > 1) moving = true;
        else { off[f] = 0; vel[f] = 0; }
        box[f] = to[f] + off[f];
      }

      if (nav > 0) { if (drawLight(c, dt)) moving = true; } else { over = 0; glow.style.opacity = 0; }

      // Holding still on a target, nothing changes: leave the last picture up.
      trail = trail.filter((o) => now - o.t < TRAIL_MS);
      const wanted = [box.x, box.y, box.w, box.h, p.x, p.y, nav, press, overText, waiting, c.accent, c.halo]
        .map((v) => (typeof v === "number" ? v.toFixed(2) : v)).join();
      const same = !trail.length && !morph && wanted === drawn;
      drawn = wanted;
      if (!same) ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = c.accent;
      for (let i = 1; i < trail.length; i++) {
        const a = 1 - (now - trail[i].t) / TRAIL_MS;
        ctx.globalAlpha = a * 0.85; ctx.lineWidth = 0.5 + a * 2.4;
        ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!overText && !same) {
        const show = 1 - nav;
        const { x, y, w: bw, h: bh } = box, L = Math.max(3, Math.min(9, 7 + (Math.min(bw, bh) - REST * 2) / 10));
        ctx.beginPath();
        for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + bw, y, -1, 1], [x, y + bh, 1, -1], [x + bw, y + bh, -1, -1]]) {
          ctx.moveTo(cx + dx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * L);
        }
        // A thin outline in the page colour keeps it visible over anything.
        ctx.strokeStyle = c.halo; ctx.lineWidth = 4; ctx.globalAlpha = 0.55 * show; ctx.stroke();
        ctx.globalAlpha = show; ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.stroke();
        ctx.globalAlpha = 1;
        const m = morph ? Math.min(1, (now - morph) / MORPH_MS) : 1;
        if (m < 1) {
          const e = m * m * (3 - 2 * m);
          ctx.beginPath();
          for (const o of ARROW) ctx.lineTo(p.x + o.x + (o.dx - o.x) * e, p.y + o.y + (o.dy - o.y) * e);
          ctx.closePath();
          ctx.strokeStyle = MAC ? "#fff" : "#000"; ctx.lineWidth = 2 + e; ctx.stroke();
          ctx.fillStyle = MAC ? "#000" : "#fff"; ctx.fill();
          ctx.globalAlpha = e; ctx.fillStyle = c.accent; ctx.fill(); ctx.globalAlpha = 1;
          moving = true;
        } else if (!waiting) {
          morph = 0;
          ctx.globalAlpha = show;
          ctx.beginPath(); ctx.arc(p.x, p.y, 4.4, 0, 7); ctx.fillStyle = c.halo; ctx.fill();
          ctx.beginPath(); ctx.arc(p.x, p.y, DOT, 0, 7); ctx.fillStyle = c.accent; ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Rest when nothing is changing; a target can still move under the mouse.
      if (moving || trail.length || target || held || recheck || press > 0.01) wake(); else last = 0;
    };
    function wake() { if (!raf) raf = requestAnimationFrame(draw); }

    const onMove = (e) => {
      if (e.pointerType !== "mouse") { hide(); return; }
      if (!p) box = null;
      waiting = false;
      if (arrow) { arrow = false; morph = performance.now(); }
      spot = null;
      const moved = !p || p.x !== e.clientX || p.y !== e.clientY;
      p = { x: e.clientX, y: e.clientY };
      look(e.target);
      if (!overText && !inNav && moved) trail.push({ ...p, t: performance.now() });
      wake();
    };
    const hide = () => { p = null; spot = null; waiting = false; trail = []; target = null; leftAt = 0; held = false; wake(); };
    const onDown = (e) => { if (e.pointerType === "mouse") { held = true; wake(); } };
    const onUp = () => { held = false; wake(); };
    const onBlur = () => { onUp(); if (waiting) hide(); };
    const onLeavePage = () => saveSpot(p);
    const onScroll = () => { if (p) { recheck = true; wake(); } };

    p = at || spot;
    waiting = !at && !!spot;
    if (at) { spot = null; recheck = true; }
    // The page is still appearing around the brackets, so keep looking for a
    // card or button under them until the mouse moves.
    const watch = waiting ? setInterval(() => {
      if (!waiting) { clearInterval(watch); return; }
      recheck = true; wake();
    }, 200) : 0;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    // Also fires when the page changes under a mouse that hasn't moved.
    window.addEventListener("pointerover", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("blur", onBlur);
    window.addEventListener("pagehide", onLeavePage);
    root.addEventListener("mouseleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(watch);
      glow.remove();
      root.classList.remove("bracket-cursor", "bracket-rest");
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pagehide", onLeavePage);
      root.removeEventListener("mouseleave", hide);
    };
  }, []);

  if (!on) return null;
  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" style={{
        position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 9999, pointerEvents: "none",
      }} />
      <style>{`
        html.bracket-cursor, html.bracket-cursor * { cursor: none !important; }
        html.bracket-cursor :is(${TEXT}) { cursor: text !important; }
      `}</style>
    </>
  );
}
