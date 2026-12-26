import { useState, useEffect, useCallback, useRef } from "react";
import { flushSync } from "react-dom";

// Two versions of the portfolio share one page:
//   classic: the full, animated original (the default)
//   calm:    the redesign, for visitors who ask for less animation
// Each site's corner button switches to the other without a reload: the new
// site grows out of the button in a circle (View Transitions API), and the
// reader stays on the section they were reading. The choice is remembered.
const loaders = {
  classic: () => import("./sites/ClassicSite"),
  calm: () => import("./sites/NewSite"),
};
const cache = {};
const load = (site) =>
  cache[site] ? Promise.resolve(cache[site]) : loaders[site]().then((m) => (cache[site] = m.default));

// The faces each site uses, so the other site's fonts can be fetched ahead.
const FONTS = {
  classic: ["400 16px 'Space Grotesk'", "500 16px 'Space Grotesk'", "600 16px 'Space Grotesk'", "700 16px 'Space Grotesk'"],
  calm: ["400 16px 'IBM Plex Sans'", "500 16px 'IBM Plex Sans'", "600 16px 'IBM Plex Sans'", "700 16px 'IBM Plex Sans'"],
};
const shared = ["700 16px Syne", "800 16px Syne", "400 16px 'JetBrains Mono'"];
const warm = (site) => {
  if (document.fonts) [...FONTS[site], ...shared].forEach((f) => document.fonts.load(f).catch(() => {}));
  return load(site).catch(() => {});
};

const SITE_KEY = "site";
const HINT_KEY = "siteHintSeen";
const SECTIONS = ["hero", "about", "experience", "achievement", "projects", "skills", "education", "contact"];

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function pickInitial() {
  const saved = read(SITE_KEY);
  if (saved === "classic" || saved === "calm") return { site: saved, chosen: true };
  // Visitors who paused the old site's animations before keep the calm one.
  if (read("motion") === "off") return { site: "calm", chosen: true };
  if (prefersReduced()) return { site: "calm", chosen: false };
  return { site: "classic", chosen: false };
}

// The section nearest the top of the screen, and how far down it sits.
function readingPosition() {
  let best = null;
  for (const id of SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top;
    if (top <= window.innerHeight * 0.35) best = { id, top };
  }
  return best;
}

function restoreReadingPosition(pos) {
  if (!pos || pos.id === "hero") { window.scrollTo({ top: 0, behavior: "instant" }); return; }
  const el = document.getElementById(pos.id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - pos.top;
  window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
}

// Same markup as the boot screen in public/index.html, so loading looks seamless.
const Boot = () => (
  <div className="boot" role="status" aria-live="polite">
    <div className="boot-name">Nishant Chaudhary</div>
    <div className="boot-line">
      <span className="boot-prompt">~$</span> loading portfolio
      <span className="boot-cursor" aria-hidden="true"></span>
    </div>
  </div>
);

export default function App() {
  const [initial] = useState(pickInitial);
  const [site, setSite] = useState(initial.site);
  const [sites, setSites] = useState(() => ({ ...cache }));
  // The note about the switch. The classic site shows it briefly on every load;
  // the calm site shows it once, to visitors sent there by their device setting.
  const [hint, setHint] = useState(() =>
    initial.site === "classic" || (!initial.chosen && read(HINT_KEY) !== "1"));
  const busy = useRef(false);

  // Load the first site now, and the other one (code and fonts) as soon as the
  // browser is idle, or the moment someone points at or focuses the button,
  // so a switch never waits on the network.
  useEffect(() => {
    let alive = true;
    const other = initial.site === "classic" ? "calm" : "classic";
    load(initial.site).then((C) => alive && setSites((s) => ({ ...s, [initial.site]: C })));
    const go = () => warm(other);
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(go, { timeout: 2500 })
      : setTimeout(go, 1500);
    return () => {
      alive = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle);
    };
  }, [initial.site]);

  useEffect(() => {
    const onIntent = (e) => {
      if (!e.target.closest || !e.target.closest("[data-site-switch]")) return;
      warm(site === "classic" ? "calm" : "classic");
    };
    document.addEventListener("pointerover", onIntent);
    document.addEventListener("focusin", onIntent);
    return () => {
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
    };
  }, [site]);

  const dismissHint = useCallback(() => {
    if (site === "calm") write(HINT_KEY, "1");
    setHint(false);
  }, [site]);

  const switchSite = useCallback(async (origin) => {
    if (busy.current) return;
    busy.current = true;
    const next = site === "classic" ? "calm" : "classic";
    write(SITE_KEY, next);
    try {
      const Next = await load(next);

      // The circle starts as the button itself (its centre and its size).
      let x = window.innerWidth / 2, y = window.innerHeight / 2, r0 = 0;
      const btn = document.querySelector("[data-site-switch]");
      if (btn) {
        const r = btn.getBoundingClientRect();
        x = r.left + r.width / 2; y = r.top + r.height / 2; r0 = r.height / 2;
      }
      if (origin) { x = origin.x; y = origin.y; }

      const pos = readingPosition();
      // A keyboard user who pressed the button keeps focus on its counterpart.
      const hadFocus = !!(document.activeElement && document.activeElement.closest &&
        document.activeElement.closest("[data-site-switch]"));
      const apply = () => {
        flushSync(() => {
          setSites((s) => ({ ...s, [next]: Next }));
          setSite(next);
        });
        restoreReadingPosition(pos);
        if (hadFocus) {
          const btn = document.querySelector("[data-site-switch]");
          if (btn) btn.focus({ preventScroll: true });
        }
      };

      // The incoming site holds back its heavy work until this is removed.
      const root = document.documentElement;
      const settle = () => {
        root.removeAttribute("data-site-entering");
        window.dispatchEvent(new Event("site:settled"));
      };
      root.setAttribute("data-site-entering", "");

      if (!document.startViewTransition) { apply(); settle(); return; }

      // Under reduced motion keep the browser's short cross-fade; otherwise
      // the new site grows out of the button.
      const reduce = prefersReduced();
      if (!reduce) root.classList.add("site-switching");
      const vt = document.startViewTransition(apply);
      if (!reduce) {
        vt.ready.then(() => {
          const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
          root.animate(
            { clipPath: [`circle(${r0}px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
          );
        }).catch(() => {});
      }
      await vt.finished.catch(() => {});
      root.classList.remove("site-switching");
      settle();
    } finally {
      // Never leave the incoming site waiting, whatever happened above.
      if (document.documentElement.hasAttribute("data-site-entering")) {
        document.documentElement.removeAttribute("data-site-entering");
        window.dispatchEvent(new Event("site:settled"));
      }
      busy.current = false;
    }
  }, [site]);

  const Current = sites[site];
  return (
    <>
      <style>{`
        html.site-switching::view-transition-old(root),
        html.site-switching::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
        html.site-switching::view-transition-old(root) { z-index: 1; }
        html.site-switching::view-transition-new(root) { z-index: 2; }
      `}</style>
      {!Current ? <Boot /> : (
        <Current onSwitchSite={switchSite} showMotionHint={hint} onMotionHintDone={dismissHint} />
      )}
    </>
  );
}
