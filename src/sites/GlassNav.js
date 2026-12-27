import { useEffect, useLayoutEffect, useRef, useState } from "react";

// The header links on both sites: plain names, with a drop of liquid glass
// resting behind the section being read. Its two edges are separate springs, the
// leading one quicker, so it stretches as it glides and settles with a small
// bounce. On the hero, where no section is current, the glass fades away.
const TOP = 14, H = 36, HEADER = 64;

const spring = (s, goal, k, c, dt) => {
  for (let n = 0; n < 4; n++) {
    const h = dt / 4;
    s.v += ((goal - s.p) * k - s.v * c) * h;
    s.p += s.v * h;
  }
  return Math.abs(goal - s.p) > 0.1 || Math.abs(s.v) > 1;
};

export default function GlassNav({ items, active, onSelect, resumeUrl, t, mode, compact, font, size = 15, children }) {
  const navRef = useRef(null);
  const glassRef = useRef(null);
  const engine = useRef(null);
  // A clicked section is current straight away, so the glass goes directly to it
  // instead of visiting every section the page scrolls past.
  const [jump, setJump] = useState(null);
  const current = jump || active;

  useEffect(() => {
    if (!jump) return undefined;
    const done = () => setJump(null);
    const id = setTimeout(done, 2000);
    const events = ["scrollend", "wheel", "touchstart"];
    events.forEach((e) => window.addEventListener(e, done, { passive: true }));
    return () => { clearTimeout(id); events.forEach((e) => window.removeEventListener(e, done)); };
  }, [jump]);

  useLayoutEffect(() => {
    const nav = navRef.current, glass = glassRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, el = null, l = null, r = null;

    const paint = () => {
      const w = Math.max(24, r.p - l.p);
      const thin = Math.min(8, Math.abs(w - el.offsetWidth) * 0.09);
      glass.style.width = `${w}px`;
      glass.style.height = `${H - thin}px`;
      glass.style.transform = `translate(${l.p}px, ${thin / 2}px)`;
    };
    const frame = (now) => {
      raf = 0;
      const dt = Math.min(0.033, (now - (last || now - 16)) / 1000); last = now;
      const L = el.offsetLeft, R = L + el.offsetWidth, right = L + R > l.p + r.p;
      const a = spring(l, L, right ? 95 : 210, right ? 17 : 21, dt);
      const b = spring(r, R, right ? 210 : 95, right ? 21 : 17, dt);
      if (a || b) raf = requestAnimationFrame(frame);
      else { l = { p: L, v: 0 }; r = { p: R, v: 0 }; last = 0; }
      paint();
    };
    const place = () => {
      if (!el) return;
      cancelAnimationFrame(raf); raf = 0; last = 0;
      l = { p: el.offsetLeft, v: 0 }; r = { p: el.offsetLeft + el.offsetWidth, v: 0 };
      paint();
    };
    const go = (id) => {
      const next = id && nav.querySelector(`[data-section="${id}"]`);
      glass.firstChild.dataset.on = next ? "" : "off";
      const hidden = !el;
      el = next || null;
      if (!el) { cancelAnimationFrame(raf); raf = 0; return; }
      if (hidden || still) place();
      else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    };
    engine.current = go;
    // Names change width when the web font arrives or the window is resized.
    const ro = new ResizeObserver(() => { if (!raf) place(); });
    ro.observe(nav);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  useLayoutEffect(() => { engine.current(current); }, [current]);

  const dark = mode === "dark";
  return (
    <nav ref={navRef} className="glass-nav" aria-label="Sections" style={{
      position: "relative", display: "flex", alignItems: "center", height: `${HEADER}px`,
      "--nav-text": t.textSecondary, "--nav-on": t.text, "--nav-pad": compact ? "10px" : "15px",
      fontFamily: font, fontSize: `${compact ? 13 : size}px`,
    }}>
      <div ref={glassRef} aria-hidden="true" className="glass-nav-drop" style={{ top: `${TOP}px` }}>
        <div data-on="off" style={{
          background: dark ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.07)",
          boxShadow: dark
            ? `inset 0 1.5px 1.5px -0.5px rgba(255,255,255,0.5), inset 0 -9px 12px -7px ${t.accent}73, 0 6px 18px rgba(0,0,0,0.45)`
            : `inset 0 1.5px 1.5px -0.5px #ffffff, inset 0 -9px 12px -7px ${t.accent}55, 0 4px 12px rgba(0,0,0,0.1)`,
        }} />
      </div>
      {items.map((s) => {
        const id = s.toLowerCase();
        return (
          <a key={s} href={`#${id}`} className="glass-nav-link" data-section={id}
            aria-current={current === id ? "true" : undefined}
            onClick={(e) => { e.preventDefault(); setJump(id === active ? null : id); onSelect(id); }}
          ><span>{s}</span></a>
        );
      })}
      <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="glass-nav-link"
        aria-label="Resume, opens in a new tab"><span>Resume</span></a>
      <div style={{ marginLeft: "var(--nav-pad)", display: "flex" }}>{children}</div>
      <style>{`
        .glass-nav-link {
          position: relative; z-index: 1; height: ${H}px; padding: 0 var(--nav-pad);
          display: inline-flex; align-items: center; white-space: nowrap;
          border-radius: ${H / 2}px; text-decoration: none; font-weight: 500; color: var(--nav-text);
          transition: color 0.3s;
        }
        .glass-nav-link:hover, .glass-nav-link[aria-current] { color: var(--nav-on); }
        .glass-nav-link:focus-visible { outline-offset: -2px; border-radius: ${H / 2}px; }
        .glass-nav-link span { display: inline-block; transition: transform 0.45s cubic-bezier(0.3, 1.5, 0.5, 1); }
        .glass-nav-link[aria-current] span { transform: scale(1.06); }
        .glass-nav-drop { position: absolute; left: 0; pointer-events: none; will-change: transform; }
        .glass-nav-drop > div {
          width: 100%; height: 100%; border-radius: ${H / 2}px;
          transition: opacity 0.3s, transform 0.5s cubic-bezier(0.3, 1.5, 0.5, 1);
        }
        .glass-nav-drop > div[data-on="off"] { opacity: 0; transform: scale(0.6); }
        @media (prefers-reduced-motion: reduce) {
          .glass-nav-link span, .glass-nav-drop > div { transition: none; }
        }
      `}</style>
    </nav>
  );
}
