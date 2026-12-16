import { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from "react";
import { FaJava, FaAmazon, FaMicrosoft, FaGithub, FaLinkedinIn, FaFileAlt, FaEnvelope, FaPhoneAlt, FaPaperPlane, FaPlay, FaTerminal } from "react-icons/fa";
import { flushSync } from "react-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "lenis/dist/lenis.css";
import {
  SiPython,
  SiJavascript,
  SiReact,
  SiNodedotjs,
  SiTypescript,
  SiDart,
  SiFlutter,
  SiAngular,
  SiMysql,
  SiScala,
  SiFlask,
  SiHtml5,
  SiCss,
  SiGooglecloud,
  SiDocker,
  SiKubernetes,
  SiTensorflow,
  SiFirebase,
  SiNeo4J,
  SiMongodb,
  SiGrafana,
  SiGit,
  SiJenkins,
  SiGitlab,
  SiFigma,
  SiBlender,
  SiFastapi,
  SiPostgresql,
  SiRedis,
  SiStreamlit,
  SiScikitlearn,
  SiPrometheus,
  SiDatabricks,
  SiSqlalchemy
} from "react-icons/si";
import { FaBrain, FaUsersCog, FaVrCardboard, FaCubes } from "react-icons/fa";
import { RocketIcon, ClockIcon, BrainIcon, BoxIcon, StarBadgeIcon, ChartIcon, GradCapIcon, HandSignIcon, WrenchIcon, CursorIcon } from "../components/ThemedIcons";
import resumePdf from "../assets/resume.pdf";
import { whenSettled } from "./settle";
import SiteSwitchButton from "./SiteSwitchButton";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Imported so the bundler emits it as static/media/resume.<contenthash>.pdf.
// The hash changes whenever the file does, so a new resume is never served
// from a stale browser or CDN cache. prebuild also copies it to
// public/resume.pdf so the plain /resume.pdf link keeps resolving.
const RESUME_URL = resumePdf;

const ThemeContext = createContext();
const useTheme = () => useContext(ThemeContext);

const themes = {
  dark: {
    bg: "#080f0d", // oklch(16% 0.012 175): dark tinted toward the mint, not zinc
    surface: "rgba(255,255,255,0.02)",
    surfaceHover: "rgba(255,255,255,0.05)",
    border: "rgba(255,255,255,0.06)",
    borderHover: "rgba(255,255,255,0.15)",
    text: "#e9f0ee", // oklch(95% 0.008 175)
    textSecondary: "rgba(233,240,238,0.62)",
    textMuted: "rgba(233,240,238,0.5)",
    textHeader: "rgba(255,255,255,0.9)",
    accent: "#00ffc8",
    accent2: "#8f9bb3",
    scanline: "rgba(0,255,200,0.008)",
    particle1: "0,255,200",
    particle2: "120,80,255",
    glow1: "rgba(0,255,200,",
    glow2: "rgba(120,80,255,",
    cardBg: "rgba(255,255,255,0.02)",
    navBg: "rgba(8,15,13,0.85)",
    selection: "#00ffc840",
  },
  light: {
    bg: "#f1f7f5", // oklch(97% 0.007 175)
    surface: "rgba(0,0,0,0.02)",
    surfaceHover: "rgba(0,0,0,0.05)",
    border: "rgba(0,0,0,0.08)",
    borderHover: "rgba(0,0,0,0.2)",
    text: "#141d1a", // oklch(22% 0.014 175)
    textSecondary: "rgba(0,0,0,0.6)",
    textMuted: "rgba(0,0,0,0.55)",
    textHeader: "rgba(255,255,255,0.9)",
    accent: "#00795f", // 4.9:1 on the light page, so small dates stay readable
    accent2: "#5b6474",
    scanline: "rgba(0,150,120,0.01)",
    particle1: "0,153,122",
    particle2: "90,48,204",
    glow1: "rgba(0,153,122,",
    glow2: "rgba(90,48,204,",
    cardBg: "rgba(255,255,255,0.7)",
    navBg: "rgba(241,247,245,0.85)",
    selection: "#00997a40",
  },
};

const useResponsive = () => {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return {
    isMobile: width < 640,
    isTablet: width >= 640 && width < 1024,
    isDesktop: width >= 1024,
    compactNav: width < 900,
    width,
  };
};

// Sections render in place. The signature is the page's one moving moment.
const FadeInSection = ({ children }) => <div>{children}</div>;

const SkillOrb = ({ name, color, isMobile }) => {
  const [hovered, setHovered] = useState(false);
  const { mode } = useTheme();
  const t = themes[mode];
  const isAwsSkill = name.startsWith("AWS (Bedrock");

  const getTechIcon = (label) => {
    const key = label.toLowerCase();
    if (key.includes("java / spring")) return FaJava;
    if (key === "java" || key.startsWith("java ")) return FaJava;
    if (key.includes("python")) return SiPython;
    if (key.includes("javascript")) return SiJavascript;
    if (key.includes("react")) return SiReact;
    if (key.includes("node.js") || key.includes("nodejs")) return SiNodedotjs;
    if (key.includes("typescript")) return SiTypescript;
    if (key.includes("dart")) return SiDart;
    if (key.includes("flutter")) return SiFlutter;
    if (key.includes("angular")) return SiAngular;
    if (key === "sql" || key === "mysql") return SiMysql;
    if (key.includes("sqlalchemy")) return SiSqlalchemy;
    if (key.includes("scala")) return SiScala;
    if (key.includes("fastapi")) return SiFastapi;
    if (key.includes("flask")) return SiFlask;
    if (key.includes("databricks")) return SiDatabricks;
    if (key.includes("postgres")) return SiPostgresql;
    if (key.includes("redis")) return SiRedis;
    if (key.includes("streamlit")) return SiStreamlit;
    if (key.includes("scikit")) return SiScikitlearn;
    if (key.includes("prometheus")) return SiPrometheus;
    if (key.includes("llm") || key.includes("rag")) return FaBrain;
    if (key.includes("html")) return SiHtml5;
    if (key.includes("css")) return SiCss;
    if (key.includes("aws")) return FaAmazon;
    if (key.includes("google cloud")) return SiGooglecloud;
    if (key.includes("microsoft azure") || key === "azure") return FaMicrosoft;
    if (key.startsWith("azure") || key.includes("power bi")) return FaMicrosoft;
    if (key.includes("docker")) return SiDocker;
    if (key.includes("kubernetes")) return SiKubernetes;
    if (key.includes("tensorflow")) return SiTensorflow;
    if (key.includes("firebase")) return SiFirebase;
    if (key.includes("neo4j")) return SiNeo4J;
    if (key.includes("mongodb")) return SiMongodb;
    if (key.includes("grafana")) return SiGrafana;
    if (key === "git") return SiGit;
    if (key.includes("jenkins")) return SiJenkins;
    if (key.includes("gitlab")) return SiGitlab;
    if (key.includes("figma")) return SiFigma;
    if (key.includes("blender")) return SiBlender;
    if (key.includes("machine learning")) return FaBrain;
    if (key.includes("agile")) return FaUsersCog;
    if (key.includes("ar / vr") || key.includes("ar/vr")) return FaVrCardboard;
    if (key.includes("model context protocol") || key.includes("crewai")) return FaCubes;
    return null;
  };

  const Icon = getTechIcon(name);

  // Quiet by default: icons sit in the text colour and only take their brand
  // colour on hover, so the section reads as a list rather than a light show.
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "7px 14px",
        maxWidth: isMobile && isAwsSkill ? "100%" : undefined,
        borderRadius: "6px",
        border: `1px solid ${hovered ? t.borderHover : t.border}`,
        background: t.surface,
        cursor: "default",
        transition: "border-color 0.2s ease",
      }}
    >
      {Icon && (
        <span style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          color: hovered ? color : t.textMuted, fontSize: 14, transition: "color 0.2s ease",
        }}>
          <Icon />
        </span>
      )}
      <span style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: "13px",
        color: hovered ? t.text : t.textSecondary,
        transition: "color 0.3s",
        whiteSpace: isMobile && isAwsSkill ? "normal" : "nowrap",
        overflowWrap: isMobile && isAwsSkill ? "anywhere" : "normal",
      }}>{name}</span>
    </div>
  );
};

// A plain figure with a hairline on its left: the numbers carry the weight,
// so there is no box, glow or count-up around them.
const StatCard = ({ value, suffix, label, isMobile }) => {
  const { mode } = useTheme();
  const t = themes[mode];

  return (
    <div style={{
      borderLeft: `1px solid ${t.borderHover}`,
      padding: isMobile ? "2px 0 2px 14px" : "2px 0 2px 20px",
    }}>
      <div style={{
        fontFamily: "'Syne', sans-serif",
        fontSize: isMobile ? "28px" : "38px", fontWeight: 700,
        color: t.text, lineHeight: 1.1, letterSpacing: "-1px",
      }}>{value}{suffix}</div>
      <div style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: isMobile ? "12px" : "13px", color: t.textSecondary,
        marginTop: "6px", lineHeight: 1.4,
      }}>{label}</div>
    </div>
  );
};

// Section title with a hairline above it. `note` is an optional short fact
// shown on the right, such as a date range.
const SectionHeading = ({ children, note }) => {
  const { mode } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();

  return (
    <div style={{
      borderTop: `1px solid ${t.border}`,
      paddingTop: isMobile ? "20px" : "28px",
      marginBottom: isMobile ? "32px" : "48px",
      display: "flex", justifyContent: "space-between", alignItems: "baseline",
      gap: "16px", flexWrap: "wrap",
    }}>
      <h2 className="sh" aria-label={typeof children === "string" ? children : undefined} style={{
        fontFamily: "'Syne', sans-serif",
        fontSize: isMobile ? "28px" : "clamp(32px, 3.6vw, 44px)",
        fontWeight: 700, color: t.text,
        margin: 0, letterSpacing: "-1px", lineHeight: 1.1,
      }}>{typeof children === "string" ? <MaskedWords text={children} className="sh-word" /> : children}</h2>
      {note && (
        <span style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "12px", color: t.textMuted, letterSpacing: "0.5px",
        }}>{note}</span>
      )}
    </div>
  );
};

// One row of the experience timeline: dates and company on the left, the role
// and what came of it on the right. Stacks into one column on phones.
const TimelineCard = ({ role, company, period, location, bullets, tech }) => {
  const { mode } = useTheme();
  const t = themes[mode];
  const { isMobile, isDesktop } = useResponsive();

  return (
    <div className="xp-row" style={{
      display: "grid",
      gridTemplateColumns: isDesktop ? "220px 1fr" : "1fr",
      gap: isDesktop ? "40px" : "12px",
      padding: isMobile ? "28px 0" : "36px 0",
      borderBottom: `1px solid ${t.border}`,
      position: "relative",
    }}>
      <span aria-hidden="true" className="xp-dot" style={{
        position: "absolute", left: isMobile ? "-22px" : "-30px", top: isMobile ? "32px" : "40px",
        width: "9px", height: "9px", borderRadius: "50%",
        background: t.bg, border: `1px solid ${t.borderHover}`,
      }} />
      <div>
        <div style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "12px", color: t.accent, letterSpacing: "0.5px", marginBottom: "6px",
        }}>{period}</div>
        <div style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "15px", fontWeight: 600, color: t.text,
        }}>{company}</div>
        <div style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "13px", color: t.textMuted, marginTop: "2px",
        }}>{location}</div>
      </div>
      <div>
        <h3 style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: isMobile ? "19px" : "22px", fontWeight: 600, color: t.text,
          margin: "0 0 8px 0", letterSpacing: "-0.3px",
        }}>{role}</h3>
        {tech && (
          <div style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: "11.5px", color: t.textMuted, marginBottom: "16px",
            lineHeight: 1.7,
          }}>{tech}</div>
        )}
        <ul style={{ margin: 0, padding: 0, listStyleType: "none" }}>
          {bullets.map((b, i) => (
            <li key={i} style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
              lineHeight: 1.7, marginBottom: "10px",
              position: "relative", paddingLeft: "18px",
            }}>
              <span style={{
                position: "absolute", left: 0, top: "0.85em",
                width: "8px", height: "1px",
                background: t.textMuted,
              }} />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const ProjectCard = ({ title, tech, bullets, icon, date, link, live }) => {
  const [hovered, setHovered] = useState(false);
  const { mode } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();

  // With a live URL there are two destinations, so the card stops being one
  // big link and offers a button each instead.
  const splitLinks = Boolean(live && link);

  const cardStyle = {
    display: "flex",
    flexDirection: "column",
    padding: isMobile ? "24px 20px" : "32px",
    borderRadius: "12px",
    border: `1px solid ${hovered ? t.borderHover : t.border}`,
    background: hovered ? t.surfaceHover : t.cardBg,
    transition: "border-color 220ms var(--ease-out), background-color 220ms var(--ease-out), transform 220ms var(--ease-out)",
    isolation: "isolate",
    cursor: link && !splitLinks ? "pointer" : "default",
    position: "relative",
    overflow: "hidden",
    minHeight: isMobile ? "260px" : "320px",
    height: "100%",
    textDecoration: "none",
    color: "inherit",
  };

  const inner = (
    <>
      <div style={{
        position: "absolute", top: "-10px", right: "-10px",
        opacity: hovered ? 0.14 : 0.06,
        transition: "opacity 0.3s",
      }}>{icon && icon({ size: isMobile ? 80 : 110 })}</div>
      {date && (
        <div style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "12px", color: t.accent,
          letterSpacing: "0.5px", marginBottom: "10px",
        }}>{date}</div>
      )}
      <div style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: "11.5px", color: t.textMuted, lineHeight: 1.7, marginBottom: "14px",
      }}>{tech}</div>
      <h3 style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: isMobile ? "19px" : "21px", fontWeight: 600, color: t.text,
        margin: "0 0 14px 0", letterSpacing: "-0.3px",
      }}>{title}</h3>
      <div style={{ flexGrow: 1 }}>
        {bullets.map((b, i) => (
          <p key={i} style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
            lineHeight: 1.7, margin: "0 0 10px 0",
          }}>{b}</p>
        ))}
      </div>
      {splitLinks ? (
        <div style={{ display: "flex", gap: "10px", marginTop: "18px", flexWrap: "wrap" }}>
          <a
            href={live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title} live demo`}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: "12px", letterSpacing: "0.5px",
              padding: "8px 14px", borderRadius: "8px",
              border: `1px solid ${t.accent}55`,
              background: `${t.accent}12`,
              color: t.accent,
              textDecoration: "none",
              transition: "transform 0.25s ease, opacity 0.25s ease, color 0.2s, background-color 0.2s, border-color 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = `${t.accent}22`; e.currentTarget.style.borderColor = t.accent; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = `${t.accent}12`; e.currentTarget.style.borderColor = `${t.accent}55`; }}
          >
            Live demo
          </a>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title} repository on GitHub`}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: "12px", letterSpacing: "0.5px",
              padding: "8px 14px", borderRadius: "8px",
              border: `1px solid ${t.border}`,
              background: t.surface,
              color: t.textSecondary,
              textDecoration: "none",
              transition: "transform 0.25s ease, opacity 0.25s ease, color 0.2s, background-color 0.2s, border-color 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = t.text; e.currentTarget.style.borderColor = t.borderHover; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = t.textSecondary; e.currentTarget.style.borderColor = t.border; }}
          >
            <FaGithub style={{ fontSize: "14px" }} /> Source
          </a>
        </div>
      ) : link && (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          marginTop: "16px",
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "12px", letterSpacing: "0.5px",
          color: hovered ? t.accent : t.textSecondary,
          transition: "color 0.3s",
        }}>
          <FaGithub style={{ fontSize: "14px" }} />
          <span>View on GitHub</span>
        </div>
      )}
    </>
  );

  const events = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  };

  return link && !splitLinks ? (
    <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`${title} repository on GitHub`} className="lift flash-card" style={cardStyle} {...events}>
      <span className="flash" aria-hidden="true" />
      {inner}
    </a>
  ) : (
    <div className="flash-card" style={cardStyle} {...events}>
      <span className="flash" aria-hidden="true" />
      {inner}
    </div>
  );
};

// Three pen strokes: "Nishant" (its final flourish crossing the t), the dot on
// the i, then "Chaudhary" closing with a descender that sweeps back underneath.
// A moveto has zero path length, so the travelling pen tip jumps the gaps
// instantly rather than sliding - which is what a pen lift looks like.
const SIGNATURE_PATH = "M 32 100 C 34 76 36 46 42 25 C 47 46 58 78 70 100 C 74 76 76 46 80 25 C 83 36 88 50 94 58 C 95 73 96 88 98 100 C 100 107 107 96 113 89 C 116 92 119 94 122 93 C 127 93 131 91 132 86 C 133 81 129 79 124 77 C 119 75 115 73 114 68 C 113 63 117 60 122 60 C 128 60 132 62 133 67 C 138 58 143 40 148 25 C 152 12 147 60 147 100 C 149 72 157 62 165 67 C 173 72 170 88 172 100 C 174 107 179 101 183 92 C 187 78 194 62 202 63 C 194 62 187 70 188 82 C 189 93 199 98 204 89 C 206 80 205 92 206 100 C 208 107 213 101 217 92 C 221 78 222 64 224 60 C 227 57 224 82 224 100 C 226 74 234 62 242 67 C 250 72 247 88 249 100 C 251 107 256 101 260 92 C 265 70 268 42 271 25 C 275 12 269 70 271 100 C 274 108 284 106 292 99 C 302 92 308 80 301 70 C 293 60 277 52 264 55 M 96 44 C 97 41 101 41 102 44 M 366 40 C 360 28 344 24 334 34 C 320 46 318 78 332 92 C 342 102 358 98 366 88 C 374 70 378 44 382 25 C 386 12 381 60 381 100 C 383 72 391 62 399 67 C 407 72 404 88 406 100 C 408 107 413 101 417 92 C 421 78 428 62 436 63 C 428 62 421 70 422 82 C 423 93 433 98 438 89 C 440 80 439 92 440 100 C 442 107 447 101 451 92 C 455 78 456 64 458 60 C 461 57 457 86 462 95 C 467 103 474 100 476 90 C 478 78 479 68 480 60 C 481 74 480 88 482 100 C 484 107 489 101 493 92 C 497 80 504 64 512 65 C 504 64 497 72 498 84 C 499 95 509 100 514 91 C 517 74 518 46 520 25 C 523 12 517 70 519 100 C 521 107 526 101 530 92 C 534 74 538 46 542 25 C 546 12 541 60 541 100 C 543 72 551 62 559 67 C 567 72 564 88 566 100 C 568 107 573 101 577 92 C 581 78 588 62 596 63 C 588 62 581 70 582 82 C 583 93 593 98 598 89 C 600 80 599 92 600 100 C 602 107 607 101 611 92 C 613 80 616 69 619 62 C 623 57 631 60 633 66 C 635 76 634 89 636 100 C 638 107 643 101 647 92 C 653 78 654 64 656 60 C 659 57 655 84 658 94 C 661 102 668 101 671 92 C 674 80 676 68 678 60 C 679 76 678 96 674 116 C 673 128 662 137 642 135 C 540 128 360 124 190 131 C 160 132 138 137 128 143";

// stroke-dasharray restarts at every subpath, so a single path element would
// reveal all three strokes at once. They get their own <path> instead, each
// drawing during its own slice of the write window.
const SIGNATURE_STROKES = SIGNATURE_PATH.split(/(?=M )/).map((s) => s.trim()).filter(Boolean);

// Splits a short heading into words that rise through a mask (the GSAP
// reveal targets `className`). The heading keeps its full text as its
// accessible name; the pieces are hidden from screen readers.
const MaskedWords = ({ text, className }) => {
  const words = String(text).split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span aria-hidden="true" style={{
        display: "inline-block", overflow: "hidden", verticalAlign: "top",
        paddingBottom: "0.12em", marginBottom: "-0.12em",
      }}>
        <span className={className} style={{ display: "inline-block" }}>{w}</span>
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
};

// The hero's ground: a field of faint mint terminal marks. One diagonal scan on
// load, a slow drift, and the marks brighten and thicken around the pointer.
// It keeps to the right of the headline so the text stays clean. Static when
// motion is paused or reduced; stops when off screen or the tab is hidden.
const ASCII_RAMP = " .:-=+*/#";
const AsciiField = () => {
  const { mode, motionOK } = useTheme();
  const t = themes[mode];
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const hex = t.accent.replace("#", "");
    const [cr, cg, cb] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const STEPS = 24;
    const fills = Array.from({ length: STEPS + 1 }, (_, i) => `rgba(${cr},${cg},${cb},${(i / STEPS).toFixed(3)})`);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let w = 0, h = 0, cell = 14, cols = 0, rows = 0, dpr = 1;
    let raf = 0, running = false, visible = true, last = 0, armed = false;
    // Every glyph at every brightness, drawn once into a sheet; each frame
    // then copies cells from it, which is far cheaper than fillText.
    const sheet = document.createElement("canvas");
    const sctx = sheet.getContext("2d");
    const GLYPHS = ASCII_RAMP.length - 1;
    const buildSheet = () => {
      const cp = Math.ceil(cell * dpr);
      sheet.width = cp * GLYPHS; sheet.height = cp * (STEPS + 1);
      sctx.clearRect(0, 0, sheet.width, sheet.height);
      sctx.font = `${(cell - 3) * dpr}px 'JetBrains Mono', monospace`;
      sctx.textAlign = "center"; sctx.textBaseline = "middle";
      for (let a = 1; a <= STEPS; a++) {
        sctx.fillStyle = fills[a];
        for (let g = 0; g < GLYPHS; g++) sctx.fillText(ASCII_RAMP[g + 1], g * cp + cp / 2, a * cp + cp / 2);
      }
    };
    const ptr = { cx: -1e4, cy: -1e4, inside: false };
    let ptrLevel = 0;
    let t0 = performance.now();
    const SCAN_MS = 1600;

    const hash = (x, y) => {
      let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const sm = (v) => v * v * (3 - 2 * v);
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      const u = sm(xf), v = sm(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 640 ? 16 : 14;
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
      buildSheet();
    };

    const draw = (now) => {
      const live = motionOK;
      const scan = live ? Math.min(1, (now - t0) / SCAN_MS) : 1;
      const rect = canvas.getBoundingClientRect();
      const px0 = ptr.cx - rect.left, py0 = ptr.cy - rect.top;
      const inside = ptr.inside && px0 >= 0 && py0 >= 0 && px0 <= w && py0 <= h;
      ptrLevel += ((inside ? 1 : 0) - ptrLevel) * 0.14;
      const drift = live ? ((now - t0) / 1000) * 0.05 : 0;
      const R = w < 640 ? 130 : 220;
      const diag = cols + rows;
      const wide = w >= 900;
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < rows; y++) {
        const cy = y * cell + cell / 2;
        for (let x = 0; x < cols; x++) {
          const cx = x * cell + cell / 2;
          let v = noise(x * 0.085 + drift, y * 0.085 - drift * 0.6);
          // Quiet behind the headline (left), fuller toward the right edge.
          const side = wide
            ? Math.min(1, Math.max(0.22, (cx / w - 0.2) * 1.6))
            : Math.min(0.75, Math.max(0.1, (cx / w - 0.45) * 1.6));
          let a = v > 0.5 ? (v - 0.5) * 1.05 * side : 0;
          if (scan < 1) {
            const d = (x + y) / diag;
            const band = 1 - Math.min(1, Math.abs(d - (scan * 1.25 - 0.1)) / 0.05);
            if (band > 0) { a = Math.max(a, band * 0.75); v = Math.max(v, 0.62 + band * 0.37); }
          }
          if (ptrLevel > 0.01) {
            const dist = Math.hypot(cx - px0, cy - py0);
            if (dist < R) {
              const k = 1 - dist / R;
              const kk = k * k * ptrLevel;
              a = Math.max(a, kk * (wide && cx / w < 0.55 ? 0.45 : 0.9));
              v = Math.min(0.999, v + kk * 0.7);
            }
          }
          if (a < 0.025) continue;
          const f = Math.min(0.999, Math.max(0, (v - 0.5) * 2));
          const ai = Math.min(STEPS, Math.round(a * STEPS));
          if (ai < 1) continue;
          const cp = Math.ceil(cell * dpr);
          ctx.drawImage(sheet, Math.floor(f * GLYPHS) * cp, ai * cp, cp, cp, cx - cell / 2, cy - cell / 2, cell, cell);
        }
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // about 30 fps is plenty for a ground
      last = now;
      draw(now);
    };
    const startLoop = () => {
      if (!armed || running || !motionOK || !visible || document.hidden) return;
      running = true; raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    draw(performance.now());
    // The scan and drift begin once the page has settled.
    const cancelStart = whenSettled(() => { armed = true; t0 = performance.now(); startLoop(); });

    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop(); else stopLoop();
    });
    io.observe(canvas);
    const onVis = () => { if (document.hidden) stopLoop(); else startLoop(); };
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e) => { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.inside = true; };
    const onLeave = () => { ptr.inside = false; };
    if (fine && motionOK) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
    }
    if (document.fonts) document.fonts.load("12px 'JetBrains Mono'").then(() => { resize(); draw(performance.now()); });

    return () => {
      cancelStart(); stopLoop(); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [t.accent, motionOK]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        pointerEvents: "none", zIndex: 0,
        maskImage: "linear-gradient(to bottom, #000 72%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 72%, transparent)",
      }}
    />
  );
};

const SIG_CYCLE = "7.4s";
// The signature starts writing once the hero intro has landed.
const SIG_DELAY = "1.5s";
const SIG_WRITE_END = 0.649;  // 4.8s writing
const SIG_HOLD_END = 0.919;   // then held to 6.8s, faded out by 7.4s

const Signature = () => {
  const { mode, motionOK } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();
  const pathRefs = useRef([]);
  const [lengths, setLengths] = useState(null);

  // Measured rather than guessed, so each stroke's slice of the write window is
  // proportional to how far the pen actually travels along it.
  useEffect(() => {
    const measured = pathRefs.current.filter(Boolean).map((el) => el.getTotalLength());
    if (measured.length === SIGNATURE_STROKES.length) setLengths(measured);
  }, []);

  const animated = motionOK && lengths !== null;
  const width = isMobile ? 280 : 520;
  const svgRef = useRef(null);

  // The pen tip (SVG time) and the ink (CSS animations) run on separate clocks
  // that start at different moments. Once the ink has started, move the pen's
  // clock to the ink's, so the tip stays on the end of the line.
  useEffect(() => {
    if (!animated) return undefined;
    let cancelled = false;
    const raf = requestAnimationFrame(() => {
      const ink = pathRefs.current[0] && pathRefs.current[0].getAnimations
        ? pathRefs.current[0].getAnimations()[0] : null;
      if (!ink) return;
      ink.ready.then(() => {
        if (!cancelled && svgRef.current && ink.currentTime != null) {
          svgRef.current.setCurrentTime(ink.currentTime / 1000);
        }
      });
    });
    return () => { cancelled = true; cancelAnimationFrame(raf); };
  }, [animated]);

  // Constant pen speed: each stroke gets write-time in proportion to its length.
  const schedule = useMemo(() => {
    if (!lengths) return null;
    const total = lengths.reduce((a, b) => a + b, 0);
    let travelled = 0;
    return lengths.map((len) => {
      const start = (travelled / total) * SIG_WRITE_END * 100;
      travelled += len;
      return { len, start, end: (travelled / total) * SIG_WRITE_END * 100 };
    });
  }, [lengths]);

  const drawKeyframes = schedule
    ? schedule
        .map(({ len, start, end }, i) => `
          @keyframes sigDraw${i} {
            0% { stroke-dashoffset: ${len.toFixed(2)}; }
            ${start > 0.001 ? `${start.toFixed(3)}% { stroke-dashoffset: ${len.toFixed(2)}; }` : ""}
            ${end.toFixed(3)}% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: 0; }
          }`)
        .join("\n")
    : "";

  return (
    <div
      role="img"
      aria-label="Nishant Chaudhary, handwritten signature"
      style={{
        // Sits in the hero, under the links. The viewBox starts a little left
        // of the first stroke, so nudge it back onto the text's left edge.
        display: "flex", justifyContent: "flex-start",
        marginTop: isMobile ? "40px" : "56px",
        marginLeft: isMobile ? "-4px" : "-10px",
        position: "relative", zIndex: 2,
      }}
    >
      <svg
        ref={svgRef}
        viewBox="20 12 672 144"
        width={width}
        height={Math.round(width * (144 / 672))}
        fill="none"
        style={{
          overflow: "visible",
          // A faint ink bleed, not a neon glow.
          filter: "none",
        }}
      >
        <defs>
          {/* Unbroken copy of every stroke - the pen tip rides this. */}
          <path id="nishantSignatureGuide" d={SIGNATURE_PATH} fill="none" stroke="none" />
        </defs>
        <style>{drawKeyframes}</style>
        <g
          style={{
            // Hidden for the single frame before the strokes have been measured.
            ...(motionOK && !animated ? { visibility: "hidden" } : null),
            ...(animated ? { animation: `sigFade ${SIG_CYCLE} ease-in-out ${SIG_DELAY} infinite backwards` } : null),
          }}
        >
          {SIGNATURE_STROKES.map((d, i) => (
            <path
              key={i}
              ref={(el) => { pathRefs.current[i] = el; }}
              d={d}
              stroke={t.accent}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={animated ? {
                strokeDasharray: lengths[i],
                // linear, to stay locked to the pen tip's constant-speed motion
                animation: `sigDraw${i} ${SIG_CYCLE} linear ${SIG_DELAY} infinite backwards`,
              } : undefined}
            />
          ))}
        </g>
        {animated && (
          <circle r="5" fill={t.accent} opacity="0">
            <animateMotion
              dur={SIG_CYCLE} begin={SIG_DELAY} repeatCount="indefinite" calcMode="linear"
              keyPoints="0;1;1" keyTimes={`0;${SIG_WRITE_END};1`}
            >
              <mpath href="#nishantSignatureGuide" />
            </animateMotion>
            <animate
              attributeName="opacity" dur={SIG_CYCLE} begin={SIG_DELAY} repeatCount="indefinite"
              values="0;1;1;0;0"
              keyTimes={`0;0.015;${(SIG_WRITE_END - 0.03).toFixed(3)};${(SIG_WRITE_END + 0.01).toFixed(3)};1`}
            />
          </circle>
        )}
      </svg>
    </div>
  );
};

// The opening strokes of SIGNATURE_PATH, verbatim: stem, diagonal, stem. The
// header mark is literally the first letter of the signature that writes itself
// at the foot of the page, so the two bookend each other.
const SIGNATURE_N_PATH = "M 32 100 C 34 76 36 46 42 25 C 47 46 58 78 70 100 C 74 76 76 46 80 25";

const LogoMark = ({ onActivate }) => {
  const { mode, motionOK } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();
  const pathRef = useRef(null);
  const [length, setLength] = useState(null);
  const [hovered, setHovered] = useState(false);
  // Bumping this remounts the stroke, which restarts the draw on every hover.
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    if (pathRef.current) setLength(pathRef.current.getTotalLength());
  }, []);

  const height = isMobile ? 20 : 24;
  const width = Math.round(height * (82 / 92));
  const redrawing = motionOK && length !== null && hovered;

  const enter = () => { setHovered(true); setReplay((r) => r + 1); };
  const leave = () => setHovered(false);

  return (
    <button
      type="button"
      onClick={onActivate}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      aria-label="Nishant Chaudhary, back to top"
      style={{
        background: "none", border: "none", padding: 0,
        cursor: "pointer", display: "inline-flex", alignItems: "center",
        lineHeight: 0,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="24 17 82 92"
        fill="none"
        aria-hidden="true"
        focusable="false"
        style={{
          overflow: "visible",
          // The same teal bloom as the cursor trail and the signature.
          filter: `drop-shadow(0 0 ${hovered ? 5 : 3}px ${t.accent}${hovered ? "cc" : "88"}) drop-shadow(0 0 ${hovered ? 15 : 9}px ${t.accent}55)`,
          transition: "filter 0.35s",
        }}
      >
        <defs>
          <linearGradient id="logoMarkStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={t.accent} />
            <stop offset="100%" stopColor={t.accent2} />
          </linearGradient>
        </defs>
        <path
          key={replay}
          ref={pathRef}
          d={SIGNATURE_N_PATH}
          stroke="url(#logoMarkStroke)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={length !== null ? {
            "--logo-len": String(length),
            strokeDasharray: length,
            animation: redrawing ? "logoDraw 0.8s cubic-bezier(0.65, 0, 0.35, 1)" : "none",
          } : undefined}
        />
        {/* Lands only once the stroke has finished, the way you'd dot a letter. */}
        <circle
          key={`dot-${replay}`}
          cx="94" cy="96" r="6.5"
          fill={t.accent}
          style={{ animation: redrawing ? "logoDot 0.8s ease-out" : "none" }}
        />
      </svg>
    </button>
  );
};

const NavDot = ({ label, active, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const { mode } = useTheme();
  const t = themes[mode];

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={`Go to ${label} section`}
      style={{
        display: "flex", alignItems: "center", gap: "12px",
        cursor: "pointer", padding: "6px 0",
        background: "none", border: "none",
      }}
    >
      <div style={{
        width: "12px", height: "12px",
        borderRadius: "50%",
        background: active ? t.accent : t.textMuted,
        transform: active ? "scale(1)" : "scale(0.67)",
        transition: "transform 0.2s, background-color 0.2s",
      }} />
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        color: hovered || active ? t.accent : t.textMuted,
        opacity: hovered || active ? 1 : 0,
        transform: hovered || active ? "translateX(0)" : "translateX(-10px)",
        transition: "opacity 0.2s, transform 0.2s, color 0.2s", whiteSpace: "nowrap",
      }}>{label}</span>
    </button>
  );
};

const MobileMenuButton = ({ open, onClick }) => {
  const { mode } = useTheme();
  const t = themes[mode];
  return (
    <button
      onClick={onClick}
      style={{
        background: "none", border: "none", cursor: "pointer",
        padding: "8px", display: "flex", flexDirection: "column",
        gap: open ? "0px" : "5px", width: "32px", height: "32px",
        justifyContent: "center", alignItems: "center",
        position: "relative", zIndex: 201,
      }}
      aria-label="Toggle menu"
    >
      <span style={{
        display: "block", width: "22px", height: "2px",
        background: t.text, borderRadius: "1px",
        transition: "transform 0.25s ease, opacity 0.25s ease, color 0.2s, background-color 0.2s, border-color 0.2s",
        transform: open ? "rotate(45deg) translateY(0px)" : "none",
        position: open ? "absolute" : "relative",
      }} />
      <span style={{
        display: "block", width: "22px", height: "2px",
        background: t.text, borderRadius: "1px",
        transition: "transform 0.25s ease, opacity 0.25s ease, color 0.2s, background-color 0.2s, border-color 0.2s",
        opacity: open ? 0 : 1,
      }} />
      <span style={{
        display: "block", width: "22px", height: "2px",
        background: t.text, borderRadius: "1px",
        transition: "transform 0.25s ease, opacity 0.25s ease, color 0.2s, background-color 0.2s, border-color 0.2s",
        transform: open ? "rotate(-45deg) translateY(0px)" : "none",
        position: open ? "absolute" : "relative",
      }} />
    </button>
  );
};

const Kbd = ({ children, onClick, title }) => {
  const { mode } = useTheme();
  const t = themes[mode];
  const [hovered, setHovered] = useState(false);

  const style = {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: onClick && hovered ? t.accent : t.textSecondary,
    padding: "2px 6px", borderRadius: "4px",
    border: `1px solid ${onClick && hovered ? `${t.accent}70` : t.border}`,
    background: t.surface,
    transition: "color 0.2s, border-color 0.2s",
  };

  if (!onClick) return <span style={style}>{children}</span>;

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ ...style, cursor: "pointer", lineHeight: 1.6 }}
    >{children}</button>
  );
};

const CommandPalette = ({ open, onClose, actions }) => {
  const { mode } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(a => (a.label + " " + (a.hint || "")).toLowerCase().includes(q));
  }, [query, actions]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      setTimeout(() => inputRef.current && inputRef.current.focus(), 30);
    }
  }, [open]);

  useEffect(() => { setSelected(0); }, [query]);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.children[selected];
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [selected]);

  if (!open) return null;

  const run = (action) => {
    onClose();
    action.perform();
  };

  const handleKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected(s => (s + 1) % Math.max(1, filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected(s => (s - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault();
      run(filtered[selected]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 300,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(6px)",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        padding: isMobile ? "80px 16px 16px" : "15vh 16px 16px",
      }}
      role="dialog" aria-modal="true" aria-label="Command palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: "560px",
          background: t.bg,
          border: `1px solid ${t.borderHover}`,
          borderRadius: "14px",
          overflow: "hidden",
          boxShadow: "0 30px 90px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{
          display: "flex", alignItems: "center", gap: "12px",
          padding: "16px 20px",
          borderBottom: `1px solid ${t.border}`,
        }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: t.accent, fontSize: "14px",
          }}>❯</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type a command or search..."
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={filtered[selected] ? `palette-opt-${filtered[selected].id}` : undefined}
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "14px", color: t.text,
              caretColor: t.accent,
            }}
          />
          <Kbd onClick={onClose} title="Close command palette">esc</Kbd>
        </div>
        <div ref={listRef} id="palette-list" role="listbox" aria-label="Commands" style={{ maxHeight: "320px", overflowY: "auto", padding: "8px" }}>
          {filtered.length === 0 && (
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "12px", color: t.textMuted,
              padding: "20px", textAlign: "center",
            }}>no results found</div>
          )}
          {filtered.map((a, i) => (
            <div
              key={a.id}
              id={`palette-opt-${a.id}`}
              role="option"
              aria-selected={i === selected}
              onClick={() => run(a)}
              onMouseEnter={() => setSelected(i)}
              style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "12px 14px", borderRadius: "8px",
                cursor: "pointer",
                background: i === selected ? `${t.accent}12` : "transparent",
                borderLeft: `2px solid ${i === selected ? t.accent : "transparent"}`,
                transition: "background 0.15s",
              }}
            >
              <span style={{
                color: i === selected ? t.accent : t.textMuted,
                fontSize: "13px", display: "flex", alignItems: "center", width: "16px",
              }}>{a.icon}</span>
              <span style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: "14px",
                color: i === selected ? t.text : t.textSecondary,
                flex: 1,
              }}>{a.label}</span>
              {a.hint && (
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px", color: t.textMuted,
                }}>{a.hint}</span>
              )}
            </div>
          ))}
        </div>
        <div style={{
          display: "flex", gap: "16px", alignItems: "center",
          padding: "10px 20px",
          borderTop: `1px solid ${t.border}`,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "10px", color: t.textMuted,
        }}>
          <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> navigate</span>
          <span><Kbd>↵</Kbd> select</span>
        </div>
      </div>
    </div>
  );
};

const GREETING_FRAMES = [
  [
    "  _   _ ___ ",
    " | | | |_ _|",
    " | |_| || | ",
    " |  _  || | ",
    " |_| |_|___|",
    "",
    "*      \\o     ",
    "        |\\    ",
    "       / \\    ",
  ].join("\n"),
  [
    "  _   _ ___ ",
    " | | | |_ _|",
    " | |_| || | ",
    " |  _  || | ",
    " |_| |_|___|",
    "",
    "        o/    *",
    "       /|      ",
    "       / \\     ",
  ].join("\n"),
  [
    "  _   _ ___ ",
    " | | | |_ _|",
    " | |_| || | ",
    " |  _  || | ",
    " |_| |_|___|",
    "",
    "       \\o/     ",
    "        |       ",
    "       / \\      ",
  ].join("\n"),
];

const isGreetingCommand = (value) => {
  const normalized = value
    .toLowerCase()
    .trim()
    .replace(/’/g, "'")
    .replace(/[!?.,:;]+$/g, "")
    .replace(/\s+/g, " ");

  // Matches greetings such as: hi, hiiii, hello there, heyyy,
  // good morning, what's up, howdy, namaste, hola, etc.
  return /^(?:h+i+|he+l+o+|he+y+|hiya|howdy|yo+|sup|wass?up|greetings?|namaste|namaskar|hola|bonjour|ciao|(?:good\s+)?(?:morning|afternoon|evening)|good\s+night|what(?:'s| is)?\s+up)\b/i.test(normalized);
};

const AsciiGreeting = ({ motionOK }) => {
  const [frame, setFrame] = useState(motionOK ? 0 : 2);

  useEffect(() => {
    if (!motionOK) {
      setFrame(2);
      return undefined;
    }

    let step = 0;
    const intervalId = window.setInterval(() => {
      step += 1;
      setFrame(step % GREETING_FRAMES.length);

      // Wave a few times, then leave the final greeting visible.
      if (step >= 11) window.clearInterval(intervalId);
    }, 190);

    return () => window.clearInterval(intervalId);
  }, [motionOK]);

  return (
    <div
      role="img"
      aria-label="An ASCII character waving hello"
      style={{ margin: "6px 0 8px" }}
    >
      <pre
        aria-hidden="true"
        style={{
          margin: 0,
          display: "inline-block",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "12px",
          lineHeight: 1.15,
          color: "#00ffc8",
          textShadow: "0 0 10px rgba(0,255,200,0.45)",
          whiteSpace: "pre",
          userSelect: "none",
        }}
      >
        {GREETING_FRAMES[frame]}
      </pre>
    </div>
  );
};

const Terminal = ({ open, onClose, scrollTo, toggleTheme, toggleMotion }) => {
  const { mode, motionOK } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();
  const [lines, setLines] = useState([
    { type: "out", text: "nishcodes terminal v1.1 - type 'help' to get started." },
    { type: "hint", text: "recruiter shortcut: try 'sudo ...' 👀" },
  ]);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIndex, setHistIndex] = useState(-1);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current && inputRef.current.focus(), 30);
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines, open]);

  if (!open) return null;

  const print = (entries) => setLines(prev => [...prev, ...entries]);

  const COMMANDS = {
    help: () => [
      "available commands:",
      "  whoami        who is this guy",
      "  about         a short intro",
      "  projects      list projects with repo links",
      "  experience    where I've worked",
      "  skills        my tech stack",
      "  education     where I studied",
      "  resume        open my resume",
      "  contact       how to reach me",
      "  github        open my GitHub",
      "  linkedin      open my LinkedIn",
      "  motion        switch to the full animated version",
      "  sudo ...  recruiter shortcut 👀",
      "  goto <section>  jump to a section",
      "  clear         clear the terminal",
      "  exit          close the terminal",
    ],
    whoami: () => ["Nishant Chaudhary - MS CS @ Indiana University, former Forward Deployed AI Engineer Intern @ ORIX."],
    about: () => [
      "I build systems that make people more capable.",
      "Recently:  forward deployed at ORIX - I sat with operations, lending, and",
      "           loan portfolio teams, then shipped the AI products they asked for:",
      "           document intelligence over an 85K+ doc knowledge base, a RAG",
      "           agent, and natural-language analytics over millions of rows.",
      "Previously: Software Engineer at Nomura, medical imaging + AR/VR at TCS.",
    ],
    projects: () => [
      "SelfHealAPI - SDK upgrade auto-repair        github.com/Nishant2306/SelfHealAPI",
      "Talos       - agentic UI automation          github.com/Nishant2306/meridian-agent-hands",
      "Relay       - LLM cost gateway                nishant2306.github.io/relay",
      "Argus       - LLM eval platform               nishant2306.github.io/argus",
      "Cue         - AI workspace agent              github.com/Siriapps/Cue",
      "DIVDASH     - D&I analytics dashboard         github.com/Nishant2306/DiveDash",
      "DISHA       - student-mentor platform         github.com/satty26/disha",
      "AID         - assistive interface for deaf    (private)",
    ],
    experience: () => [
      "2026       Forward Deployed AI Engineer Intern   ORIX (Remote)",
      "2024-2025  Software Engineer                     Nomura Holdings",
      "2024       Software Dev Intern                   Nomura Holdings",
      "2023       Software Dev Intern                   Tata Consultancy Services",
    ],
    skills: () => [
      "languages   Python, Java, C++, TypeScript, JavaScript, SQL, Scala",
      "frameworks  Spring Boot, FastAPI, React, Node.js, Angular, Flutter, Flask",
      "cloud       Azure (AI Search, Document Intelligence, Logic Apps, Functions,",
      "            Databricks, Genie), GCP, Docker, Kubernetes, CI/CD",
      "ai/ml       RAG, vector search, LLM evaluation, HDBSCAN, PyTorch, CrewAI",
      "infra       PostgreSQL, pgvector, MySQL, Redis Stack, Neo4j, Prometheus, Grafana",
    ],
    education: () => [
      "2025-2027  MS Computer Science   Indiana University (GPA 3.76/4.0)",
      "2020-2024  B.Tech CSE            IIIT Pune (GPA 8.04/10)",
    ],
    contact: () => [
      "email      nishantchaudhary0512@gmail.com",
      "phone      +1 (930) 904-4657",
      "linkedin   linkedin.com/in/nishant-nishcodes",
    ],
    resume: () => {
      window.open(RESUME_URL, "_blank", "noopener");
      return ["opening resume..."];
    },
    github: () => {
      window.open("https://github.com/Nishant2306", "_blank", "noopener");
      return ["opening github..."];
    },
    linkedin: () => {
      window.open("https://www.linkedin.com/in/nishant-nishcodes/", "_blank", "noopener");
      return ["opening linkedin..."];
    },
    theme: () => {
      toggleTheme();
      return ["theme toggled."];
    },
    motion: () => {
      setTimeout(() => toggleMotion(), 350);
      return ["switching to the full animated version..."];
    },
    date: () => [new Date().toString()],
  };

  const runCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setCmdHistory(prev => [...prev, cmd]);
    setHistIndex(-1);
    const echo = { type: "in", text: cmd };
    const lower = cmd.toLowerCase();

    if (isGreetingCommand(cmd)) {
      print([
        echo,
        { type: "wave" },
        { type: "out", text: "Hi there! Thanks for stopping by." },
        { type: "hint", text: "Type 'help' to explore - or try 'sudo hire-me' if you have an opportunity." },
      ]);
      return;
    }

    if (lower === "clear") {
      setLines([]);
      return;
    }
    if (lower === "exit" || lower === "quit") {
      setLines(prev => [...prev, echo, { type: "out", text: "bye. 👋" }]);
      setTimeout(onClose, 400);
      return;
    }
    if (lower.startsWith("goto ")) {
      const section = lower.slice(5).trim();
      const valid = ["about", "experience", "achievement", "projects", "skills", "education", "contact", "hero"];
      if (valid.includes(section)) {
        scrollTo(section);
        print([echo, { type: "out", text: `navigating to ${section}...` }]);
      } else {
        print([echo, { type: "out", text: `unknown section: ${section}. try: ${valid.join(", ")}` }]);
      }
      return;
    }
    if (lower === "sudo hire-me" || lower === "sudo hire me") {
      print([
        echo,
        { type: "out", text: "[sudo] validating recruiter permissions..." },
        { type: "success", text: "permission granted. ✔" },
        { type: "out", text: "email nishantchaudhary0512@gmail.com to complete the process." },
      ]);
      return;
    }
    if (lower.startsWith("sudo")) {
      print([echo, { type: "out", text: "nice try. this incident will be reported. (try 'sudo hire-me')" }]);
      return;
    }
    const fn = COMMANDS[lower];
    if (fn) {
      const out = fn();
      print([echo, ...out.map(text => ({ type: "out", text }))]);
    } else {
      print([echo, { type: "out", text: `command not found: ${cmd}. type 'help' for the list.` }]);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") {
      runCommand(input);
      setInput("");
    } else if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length) {
        const ni = histIndex === -1 ? cmdHistory.length - 1 : Math.max(0, histIndex - 1);
        setHistIndex(ni);
        setInput(cmdHistory[ni]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIndex >= 0) {
        const ni = histIndex + 1;
        if (ni >= cmdHistory.length) { setHistIndex(-1); setInput(""); }
        else { setHistIndex(ni); setInput(cmdHistory[ni]); }
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current && inputRef.current.focus()}
      style={{
        position: "fixed",
        left: "50%", transform: "translateX(-50%)",
        bottom: isMobile ? "12px" : "28px",
        width: isMobile ? "calc(100vw - 24px)" : "min(720px, calc(100vw - 48px))",
        height: isMobile ? "55vh" : "400px",
        background: mode === "dark" ? "rgba(6,6,10,0.96)" : "rgba(20,20,30,0.97)",
        border: `1px solid ${t.accent}30`,
        borderRadius: "12px",
        boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        backdropFilter: "blur(16px)",
        zIndex: 290,
        display: "flex", flexDirection: "column",
        overflow: "hidden",
      }}
      role="dialog" aria-label="Interactive terminal"
    >
      <div style={{
        display: "flex", alignItems: "center", gap: "8px",
        padding: "10px 14px",
        borderBottom: `1px solid rgba(255,255,255,0.08)`,
        background: "rgba(255,255,255,0.03)",
      }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ width: "10px", height: "10px", borderRadius: "50%", background: c }} />
        ))}
        <span style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: "11px", color: "rgba(255,255,255,0.5)",
          marginLeft: "8px", flex: 1,
        }}>nishant@portfolio: ~</span>
        <button
          onClick={onClose}
          aria-label="Close terminal"
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(255,255,255,0.5)", fontSize: "14px",
            fontFamily: "'IBM Plex Sans', sans-serif", padding: "2px 6px",
          }}
        >✕</button>
      </div>
      <div ref={bodyRef} data-lenis-prevent style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>
        {lines.map((l, i) => {
          if (l.type === "wave") {
            return <AsciiGreeting key={`wave-${i}`} motionOK={motionOK} />;
          }

          const lineColor =
            l.type === "in"
              ? "#00ffc8"
              : l.type === "hint"
                ? "#c7a7ff"
                : l.type === "success"
                  ? "#7dffb2"
                  : "rgba(255,255,255,0.7)";

          return (
            <div key={i} style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: "12px", lineHeight: 1.8,
              whiteSpace: "pre-wrap", wordBreak: "break-word",
              color: lineColor,
            }}>
              {l.type === "in" ? `❯ ${l.text}` : l.text}
            </div>
          );
        })}
      </div>
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "10px 16px",
        borderTop: "1px solid rgba(255,255,255,0.08)",
      }}>
        <span style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          color: "#00ffc8", fontSize: "13px",
        }}>❯</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal command input"
          style={{
            flex: 1, background: "none", border: "none", outline: "none",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "13px", color: "#e9f0ee",
            caretColor: "#00ffc8",
          }}
        />
      </div>
    </div>
  );
};

// A short note for visitors who land here because their device asks for less
// motion: the livelier site exists, and the corner button switches to it.
const MotionHint = ({ onDone }) => {
  const { mode, motionOK } = useTheme();
  const t = themes[mode];
  const { isMobile } = useResponsive();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShown(true), 1400);
    const onKey = (e) => { if (e.key === "Escape") onDone(); };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(id); window.removeEventListener("keydown", onKey); };
  }, [onDone]);
  if (!shown) return null;
  return (
    <div role="status" style={{
      position: "fixed", zIndex: 121,
      left: isMobile ? "14px" : "20px", bottom: isMobile ? "62px" : "70px",
      width: isMobile ? "calc(100vw - 28px)" : "320px", boxSizing: "border-box",
      padding: "16px 18px 14px",
      background: mode === "dark" ? "#0f1a17" : "#ffffff",
      border: `1px solid ${t.borderHover}`, borderRadius: "14px",
      boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
      fontFamily: "'IBM Plex Sans', sans-serif",
      animation: motionOK ? "hintIn 320ms var(--ease-out)" : "none",
    }}>
      <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.55, color: t.text }}>
        You're seeing the calm version of this site, because your device asks for less motion.
      </p>
      <p style={{ margin: "6px 0 12px", fontSize: "14px", lineHeight: 1.55, color: t.textSecondary }}>
        There's a livelier version too. The button below switches to it, and back, whenever you like.
      </p>
      <button className="press" onClick={onDone} style={{
        background: "none", border: `1px solid ${t.border}`, borderRadius: "8px",
        color: t.text, fontFamily: "inherit", fontSize: "13px", fontWeight: 500,
        padding: "7px 14px", cursor: "pointer",
        transition: "border-color 160ms var(--ease-out), transform 160ms var(--ease-out)",
      }}>Got it</button>
      <span aria-hidden="true" style={{
        position: "absolute", left: "14px", bottom: "-6px", width: "10px", height: "10px",
        background: mode === "dark" ? "#0f1a17" : "#ffffff",
        borderRight: `1px solid ${t.borderHover}`, borderBottom: `1px solid ${t.borderHover}`,
        transform: "rotate(45deg)",
      }} />
    </div>
  );
};

// The calmer redesign. Its corner button switches back to the full, animated
// site (ClassicSite); the shell in App.js runs the transition.
export default function NewSite({ onSwitchSite, showMotionHint, onMotionHintDone }) {
  const [mode, setMode] = useState("dark");
  const [activeSection, setActiveSection] = useState("hero");
  const [scrollY, setScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  // Keeps all of its own motion, unless the device asks for reduced motion.
  const [motionOK] = useState(() =>
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { isMobile, isTablet, compactNav, width } = useResponsive();

  const toggle = useCallback(() => {
    const flip = () => setMode(m => m === "dark" ? "light" : "dark");
    if (!motionOK || !document.startViewTransition) { flip(); return; }
    document.startViewTransition(() => flushSync(flip));
  }, [motionOK]);
  const toggleMotion = useCallback((e) => {
    if (onMotionHintDone) onMotionHintDone();
    if (onSwitchSite) onSwitchSite(e && e.clientX ? { x: e.clientX, y: e.clientY } : null);
  }, [onSwitchSite, onMotionHintDone]);
  const t = themes[mode];

  // Smooth wheel and trackpad scrolling. Off entirely when motion is paused or
  // the OS asks for reduced motion, so scrolling is then plain and native.
  const lenisRef = useRef(null);
  useEffect(() => {
    if (!motionOK) return;
    let lenis = null;
    const tick = (time) => lenis && lenis.raf(time * 1000);
    const cancel = whenSettled(() => {
      lenis = new Lenis({ lerp: 0.12 });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    });
    return () => {
      cancel();
      if (!lenis) return;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motionOK]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTerminalOpen(false);
        setPaletteOpen(o => !o);
        return;
      }
      if (typing) return;
      if (e.key === "`") {
        e.preventDefault();
        setPaletteOpen(false);
        setTerminalOpen(o => !o);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setTerminalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // One GSAP context for the page's motion. Reverted (everything back to its
  // final, readable state) whenever motion is paused or reduced.
  const pageRef = useRef(null);
  useGSAP((context, contextSafe) => {
    if (!motionOK) return undefined;
    const q = gsap.utils.selector(pageRef);

    // Hero: the name rises through its mask, then the sentence and actions.
    // Explicit end values everywhere: several of these elements carry their own
    // CSS transitions, and reading their "current" value mid-transition (after a
    // revert) would freeze them half-hidden.
    const done = { clearProps: "transform,opacity,visibility" };
    // Built paused: the hidden first states paint now, and it plays once the
    // page has settled (straight away on a normal load, after the circle
    // reveal on a switch from the other site).
    const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
      .fromTo(q("header"), { y: -14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", ...done }, 0.1)
      .fromTo(q(".hero-line"), { yPercent: 118 }, { yPercent: 0, duration: 1.15, stagger: 0.1 }, 0.15)
      .fromTo(q(".hero-intro"), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", ...done }, 0.6)
      .fromTo(q(".hero-actions > a"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: "power3.out", ...done }, 0.78);

    const start = contextSafe(() => {
    // Only play the intro when the hero is on screen; otherwise land it.
    if (window.scrollY < window.innerHeight * 0.5) intro.play(); else intro.progress(1);
    });

    // The scroll effects measure the whole page, so they are set up in a
    // separate idle moment, after the intro has its first frames.
    const setupScroll = contextSafe(() => {
    // Section headings: words rise through a mask, once.
    q(".sh").forEach((h) => {
      gsap.fromTo(h.querySelectorAll(".sh-word"), { yPercent: 115 }, {
        yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.05,
        scrollTrigger: { trigger: h, start: "top 86%", once: true },
      });
    });

    // The achievement headline reads itself in as you scroll.
    q(".ach-head").forEach((head) => {
      gsap.fromTo(head.querySelectorAll(".ach-word"),
        { opacity: 0.14, filter: "blur(6px)", y: "0.14em" },
        {
          opacity: 1, filter: "blur(0px)", y: 0, ease: "none", stagger: 0.12,
          scrollTrigger: { trigger: head, start: "top 88%", end: "top 40%", scrub: 0.6 },
        });
    });

    // Experience: a rail that fills as you read down the roles.
    q(".xp-list").forEach((list) => {
      gsap.fromTo(list.querySelector(".xp-fill"), { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: list, start: "top 62%", end: "bottom 62%", scrub: true },
      });
      list.querySelectorAll(".xp-row").forEach((row) => {
        ScrollTrigger.create({
          trigger: row, start: "top+=40 62%",
          onEnter: () => row.classList.add("is-reached"),
          onLeaveBack: () => row.classList.remove("is-reached"),
        });
      });
    });

    // Skills: each group's chips settle in one after another.
    q(".chip-group").forEach((g) => {
      gsap.fromTo(g.children, { y: 14, autoAlpha: 0 }, {
        y: 0, autoAlpha: 1, duration: 0.55, ease: "power2.out", stagger: 0.025,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: g, start: "top 88%", once: true },
      });
    });

    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
    });

    let idle = 0;
    const cancel = whenSettled(() => {
      start();
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(setupScroll, { timeout: 500 })
        : setTimeout(setupScroll, 120);
    });
    return () => {
      cancel();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle);
    };
  }, { scope: pageRef, dependencies: [motionOK], revertOnUpdate: true });

  // Project cards: one pointer lights the nearest cards and their borders.
  useEffect(() => {
    if (!motionOK || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const grid = pageRef.current;
    if (!grid) return undefined;
    const R = 260;
    let raf = 0, px = -1e4, py = -1e4;
    const update = () => {
      raf = 0;
      grid.querySelectorAll(".flash-card").forEach((card) => {
        const r = card.getBoundingClientRect();
        const x = px - r.left, y = py - r.top;
        const dx = Math.max(0, -x, x - r.width), dy = Math.max(0, -y, y - r.height);
        card.style.setProperty("--fx", `${x}px`);
        card.style.setProperty("--fy", `${y}px`);
        card.style.setProperty("--fo", Math.hypot(dx, dy) < R ? "1" : "0");
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onMove = (e) => { px = e.clientX; py = e.clientY; schedule(); };
    const onLeave = () => { px = -1e4; py = -1e4; schedule(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      grid.querySelectorAll(".flash-card").forEach((c) => c.style.setProperty("--fo", "0"));
    };
  }, [motionOK]);

  const sections = ["hero", "about", "experience", "achievement", "projects", "skills", "education", "contact"];

  const sectionPx = isMobile ? "20px" : isTablet ? "32px" : "48px";
  const sectionPy = isMobile ? "72px" : "112px";

  useEffect(() => {

    const onScroll = () => {
      setScrollY(window.scrollY);
      const sectionEls = sections.map(s => document.getElementById(s));
      const current = sectionEls.reduce((acc, el) => {
        if (el && el.getBoundingClientRect().top < window.innerHeight / 2) return el.id;
        return acc;
      }, 'hero');
      setActiveSection(current);

    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (lenisRef.current && el) lenisRef.current.scrollTo(el);
    else el?.scrollIntoView({ behavior: "auto" });
    setMobileMenuOpen(false);
  };

  const skillCategories = [
    {
      title: "Languages & frameworks",
      skills: [
        { name: "Java / Spring Boot", color: "#00ffc8" },
        { name: "Python", color: "#7850ff" },
        { name: "C++", color: "#00599c" },
        { name: "FastAPI", color: "#009688" },
        { name: "JavaScript", color: "#FFD700" },
        { name: "React.js", color: "#00d4ff" },
        { name: "Node.js", color: "#00ffc8" },
        { name: "TypeScript", color: "#3178c6" },
        { name: "Dart / Flutter", color: "#7850ff" },
        { name: "Angular", color: "#dd0031" },
        { name: "SQL", color: "#00ffc8" },
        { name: "Scala", color: "#dc322f" },
        { name: "RESTful APIs", color: "#FFD700" },
        { name: "Flask", color: "#00d4ff" },
        { name: "SQLAlchemy", color: "#D71F00" },
        { name: "Alembic", color: "#7850ff" },
        { name: "HTML / CSS", color: "#e34c26" },
      ],
    },
    {
      title: "Cloud & technologies",
      skills: [
        { name: "AWS (Bedrock, SageMaker, Lambda, EC2, S3)", color: "#FF9900" },
        { name: "Google Cloud Platform", color: "#4285f4" },
        { name: "Microsoft Azure", color: "#00bcf2" },
        { name: "Azure AI Search", color: "#00bcf2" },
        { name: "Azure AI Document Intelligence", color: "#0078d4" },
        { name: "Azure Logic Apps", color: "#0078d4" },
        { name: "Azure Functions", color: "#FFD700" },
        { name: "Azure Databricks", color: "#FF3621" },
        { name: "Databricks Genie", color: "#FF3621" },
        { name: "Azure Data Factory", color: "#00bcf2" },
        { name: "Power BI", color: "#F2C811" },
        { name: "PostgreSQL / pgvector", color: "#4169E1" },
        { name: "MySQL", color: "#4479A1" },
        { name: "Redis Stack / RedisVL", color: "#DC382D" },
        { name: "Docker", color: "#00d4ff" },
        { name: "Docker Compose", color: "#00d4ff" },
        { name: "Kubernetes", color: "#326ce5" },
        { name: "PyTorch", color: "#ee4c2c" },
        { name: "TensorFlow", color: "#ff6f00" },
        { name: "HDBSCAN", color: "#4285f4" },
        { name: "Firebase", color: "#FFD700" },
        { name: "Neo4j", color: "#00ffc8" },
        { name: "MongoDB", color: "#47A248" },
        { name: "Grafana", color: "#F46800" },
        { name: "Prometheus", color: "#E6522C" },
        { name: "Streamlit", color: "#FF4B4B" },
        { name: "scikit-learn", color: "#F7931E" },
        { name: "CrewAI", color: "#7850ff" },
      ],
    },
    {
      title: "Tools & platforms",
      skills: [
        { name: "Git", color: "#f05032" },
        { name: "CI/CD (Jenkins, GitLab, GitHub Actions)", color: "#00ffc8" },
        { name: "Ansible", color: "#ee0000" },
        { name: "Distributed Systems", color: "#00d4ff" },
        { name: "Pact Broker", color: "#7850ff" },
        { name: "Machine Learning", color: "#FFD700" },
        { name: "LLM Evaluation", color: "#FFD700" },
        { name: "Prompt Engineering", color: "#00ffc8" },
        { name: "RAG / Vector Search", color: "#7850ff" },
        { name: "Semantic Caching", color: "#DC382D" },
        { name: "Static Analysis", color: "#3178c6" },
        { name: "A/B Testing", color: "#00d4ff" },
        { name: "Observability (OpenTelemetry)", color: "#f5a623" },
        { name: "Agile / Scrum", color: "#00d4ff" },
        { name: "AR / VR", color: "#7850ff" },
        { name: "Blender", color: "#e87d0d" },
        { name: "Model Context Protocol", color: "#00ffc8" },
        { name: "Figma / UI-UX", color: "#a259ff" },
      ],
    },
  ];

  const LINKEDIN_URL = "https://www.linkedin.com/in/nishant-nishcodes/";
  const GITHUB_URL = "https://github.com/Nishant2306";

  // One filled button per screen; everything else is a quiet outline.
  const primaryButton = {
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontSize: "15px", fontWeight: 600,
    padding: isMobile ? "12px 20px" : "13px 24px",
    borderRadius: "8px",
    background: t.accent, color: mode === "dark" ? "#080f0d" : "#f1f7f5",
    textDecoration: "none", transition: "opacity 0.2s, transform 160ms var(--ease-out)",
    display: "inline-flex", alignItems: "center", gap: "10px",
  };
  const quietButton = {
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontSize: "15px", fontWeight: 500,
    padding: isMobile ? "12px 18px" : "13px 22px",
    borderRadius: "8px",
    border: `1px solid ${t.border}`, background: "transparent",
    color: t.textSecondary,
    textDecoration: "none", transition: "color 0.2s, border-color 0.2s, transform 160ms var(--ease-out)",
    display: "inline-flex", alignItems: "center", gap: "10px",
  };
  const hoverQuiet = {
    onMouseEnter: (e) => { e.currentTarget.style.color = t.text; e.currentTarget.style.borderColor = t.borderHover; },
    onMouseLeave: (e) => { e.currentTarget.style.color = t.textSecondary; e.currentTarget.style.borderColor = t.border; },
  };

  const navItems = ['About', 'Experience', 'Achievement', 'Projects', 'Skills', 'Education', 'Contact'];

  const paletteActions = [
    { id: "terminal", label: "Open Terminal", hint: "` key", icon: <FaTerminal />, perform: () => setTerminalOpen(true) },
    ...navItems.map(s => ({
      id: `goto-${s.toLowerCase()}`,
      label: `Go to ${s}`,
      hint: "section",
      icon: "#",
      perform: () => scrollTo(s.toLowerCase()),
    })),
    { id: "github", label: "Open GitHub", hint: "link", icon: <FaGithub />, perform: () => window.open(GITHUB_URL, "_blank", "noopener") },
    { id: "linkedin", label: "Open LinkedIn", hint: "link", icon: <FaLinkedinIn />, perform: () => window.open(LINKEDIN_URL, "_blank", "noopener") },
    { id: "resume", label: "Open Resume", hint: "pdf", icon: <FaFileAlt />, perform: () => window.open(RESUME_URL, "_blank", "noopener") },
    { id: "email", label: "Send an Email", hint: "contact", icon: <FaEnvelope />, perform: () => { window.location.href = "mailto:nishantchaudhary0512@gmail.com"; } },
    { id: "motion", label: "Turn on animation", hint: "full version", icon: <FaPlay />, perform: () => toggleMotion() },
    // { id: "theme", label: mode === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme", hint: "theme", icon: "◐", perform: toggle },
  ];

  return (
    <ThemeContext.Provider value={{ mode, toggle, motionOK, toggleMotion }}>
      <div ref={pageRef} style={{
        background: t.bg,
        color: t.text,
        minHeight: "100vh",
        position: "relative",
        overflowX: "clip",
        transition: "background 0.6s ease, color 0.6s ease",
      }}>
        <style>{`
          :root {
            --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
            --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
          }
          @keyframes hintIn {
            from { opacity: 0; transform: translateY(6px); }
            to { opacity: 1; transform: none; }
          }
          @keyframes menuFade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes menuItemIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
          ::view-transition-old(root), ::view-transition-new(root) {
            animation-duration: 250ms;
            animation-timing-function: var(--ease-out);
          }
          @keyframes logoDraw {
            from { stroke-dashoffset: var(--logo-len); }
            to   { stroke-dashoffset: 0; }
          }
          @keyframes logoDot {
            0%, 70% { opacity: 0; }
            100%    { opacity: 1; }
          }
          @keyframes sigFade {
            0%, ${(SIG_HOLD_END * 100).toFixed(1)}% { opacity: 1; }
            100% { opacity: 0; }
          }
          ::selection { background: ${t.selection}; color: ${t.text}; }
          * { scrollbar-width: thin; scrollbar-color: ${t.borderHover} ${t.bg}; box-sizing: border-box; }
          *::-webkit-scrollbar { width: 8px; }
          *::-webkit-scrollbar-track { background: ${mode === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)"}; border-radius: 4px; }
          *::-webkit-scrollbar-thumb { background: ${t.borderHover}; border-radius: 4px; }
          *::-webkit-scrollbar-thumb:hover { background: ${t.accent}80; }
          html { scroll-behavior: auto; }
          html, body { background: ${t.bg}; }
          ${motionOK ? `
          .press:active { transform: scale(0.97); }
          @media (hover: hover) and (pointer: fine) {
            .lift:hover { transform: translateY(-2px); }
          }
          .lift:active { transform: translateY(0) scale(0.99); }
          .xp-dot { transition: background-color 300ms var(--ease-out), border-color 300ms var(--ease-out), transform 300ms var(--ease-out); }
          .xp-row.is-reached .xp-dot { background: ${t.accent} !important; border-color: ${t.accent} !important; transform: scale(1.2); }
          ` : `
          .xp-dot { background: ${t.accent} !important; border-color: ${t.accent} !important; }
          `}
          .flash {
            position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1;
            opacity: var(--fo, 0); transition: opacity 240ms var(--ease-out);
            background: radial-gradient(300px circle at var(--fx, -999px) var(--fy, -999px), ${t.accent}1c, transparent 70%);
          }
          .flash::after {
            content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
            background: radial-gradient(300px circle at var(--fx, -999px) var(--fy, -999px), ${t.accent}, ${t.accent}55 40%, transparent 72%);
            -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
            -webkit-mask-composite: xor;
            mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
          }
          @media (forced-colors: active) { .flash { display: none; } }
          a:focus-visible, button:focus-visible, input:focus-visible {
            outline: 2px solid ${t.accent};
            outline-offset: 3px;
            border-radius: 4px;
          }
        `}</style>
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={paletteActions} />
        <Terminal
          open={terminalOpen}
          onClose={() => setTerminalOpen(false)}
          scrollTo={scrollTo}
          toggleTheme={toggle}
          toggleMotion={toggleMotion}
        />
        <SiteSwitchButton
          label="Turn on animation"
          ariaLabel="Turn on animation: switch to the full animated version of this site"
          icon={<FaPlay style={{ marginLeft: "2px" }} />}
          onActivate={toggleMotion}
          isMobile={isMobile}
          font="'IBM Plex Sans', sans-serif"
          colors={{ accent: t.accent, border: t.border, bg: t.navBg, text: t.textSecondary }}
        />
        {showMotionHint && <MotionHint onDone={onMotionHintDone} />}
        {width >= 1360 && (
          <nav style={{
            position: "fixed", right: "32px", top: "50%",
            transform: "translateY(-50%)", zIndex: 100,
            display: "flex", flexDirection: "column", gap: "8px",
            alignItems: "flex-end",
          }}>
            {sections.map(s => (
              <NavDot
                key={s} label={s}
                active={activeSection === s}
                onClick={() => scrollTo(s)}
              />
            ))}
          </nav>
        )}
        <div style={{
          position: "fixed", top: 0, left: 0, height: "2px",
          width: `${Math.min(100, (scrollY / Math.max(1, (typeof document !== "undefined" ? document.documentElement.scrollHeight : 1) - (typeof window !== "undefined" ? window.innerHeight : 0))) * 100)}%`,
          background: t.accent,
          opacity: 0.7,
          zIndex: 200,
          pointerEvents: "none",
        }} />
        <header style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 150,
          padding: isMobile ? '16px 20px' : isTablet ? '20px 32px 20px 48px' : '20px 48px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: t.navBg,
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid ' + t.border,
          transition: 'background-color 0.4s, border-color 0.4s',
        }}
        >
          <LogoMark onActivate={() => scrollTo("hero")} />
          {!compactNav && (
            <div style={{ display: "flex", gap: isTablet ? "20px" : "32px", alignItems: "center" }}>
              {navItems.map(s => (
                <a
                  key={s}
                  href={`#${s.toLowerCase()}`}
                  onClick={(e) => { e.preventDefault(); scrollTo(s.toLowerCase()); }}
                  style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: "14px", letterSpacing: "0",
                    color: t.textSecondary, cursor: "pointer", transition: "color 0.2s",
                    background: "none", border: "none", padding: 0,
                    textDecoration: "none",
                  }}
                  onMouseEnter={e => e.target.style.color = t.text}
                  onMouseLeave={e => e.target.style.color = t.textSecondary}
                >{s}</a>
              ))}
              <button
                onClick={() => setPaletteOpen(true)}
                aria-label="Open command palette"
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "10px", letterSpacing: "1px",
                  color: t.textSecondary,
                  background: t.surface,
                  border: `1px solid ${t.border}`,
                  borderRadius: "6px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  transition: "color 0.2s, border-color 0.2s",
                  display: "inline-flex", alignItems: "center", gap: "6px",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = t.accent;
                  e.currentTarget.style.borderColor = `${t.accent}60`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = t.textSecondary;
                  e.currentTarget.style.borderColor = t.border;
                }}
              >CTRL K</button>
            </div>
          )}
          {compactNav && (
            <MobileMenuButton open={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} />
          )}
        </header>
        {compactNav && mobileMenuOpen && (
          <div style={{
            position: "fixed", inset: 0, zIndex: 140,
            background: mode === "dark" ? "rgba(8,15,13,0.95)" : "rgba(241,247,245,0.95)",
            backdropFilter: "blur(20px)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: "32px",
            animation: motionOK ? "menuFade 200ms var(--ease-out)" : "none",
          }}>
            {navItems.map((s, i) => (
              <a
                key={s}
                href={`#${s.toLowerCase()}`}
                onClick={(e) => { e.preventDefault(); scrollTo(s.toLowerCase()); }}
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: "28px", fontWeight: 600,
                  color: t.text, cursor: "pointer",
                  transition: "color 0.2s",
                  background: "none", border: "none", padding: 0,
                  opacity: motionOK ? 0 : 1,
                  animation: motionOK ? `menuItemIn 260ms var(--ease-out) ${40 + i * 40}ms forwards` : "none",
                  textDecoration: "none",
                }}
              >{s}</a>
            ))}
          </div>
        )}

        <section id="hero" style={{
          minHeight: isMobile ? "auto" : "100vh",
          display: "flex", alignItems: "center",
          position: "relative", zIndex: 2,
        }}>
          <AsciiField />
          <div style={{
            width: "100%", maxWidth: "1100px", margin: "0 auto",
            padding: isMobile ? `128px ${sectionPx} 48px` : `128px ${sectionPx} 64px`,
            position: "relative", zIndex: 1,
          }}>

            <h1 aria-label="Nishant Chaudhary" style={{
              fontFamily: "'Syne', sans-serif",
              // Syne is very wide: "Chaudhary" runs about 8.8em, so on phones
              // size it from the viewport to keep the word inside the gutters.
              fontSize: isMobile ? "min(56px, calc((100vw - 48px) / 9))" : "clamp(64px, 8.4vw, 108px)",
              fontWeight: 800, color: t.text,
              lineHeight: 0.98, margin: isMobile ? "0 0 22px 0" : "0 0 32px 0",
              letterSpacing: isMobile ? "-1.5px" : "-3px",
            }}>
              {["Nishant", "Chaudhary"].map((line) => (
                <span key={line} aria-hidden="true" style={{
                  display: "block", overflow: "hidden",
                  paddingBottom: "0.14em", marginBottom: "-0.14em",
                }}>
                  <span className="hero-line" style={{ display: "block" }}>{line}</span>
                </span>
              ))}
            </h1>

            <p className="hero-intro" style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: isMobile ? "17px" : "21px", fontWeight: 400,
              color: t.textSecondary, lineHeight: 1.55,
              maxWidth: "640px", margin: 0,
            }}>
              Full-stack software engineer building AI products: document intelligence and RAG
              at <span style={{ color: t.text }}>ORIX</span>, developer platforms
              at <span style={{ color: t.text }}>Nomura</span>, and LLM tooling of my own. Now doing an MS in Computer Science at Indiana University Bloomington.
            </p>

            <div className="hero-actions" style={{
              display: "flex", gap: "10px", flexWrap: "wrap",
              marginTop: isMobile ? "28px" : "40px",
            }}>
              <a href="mailto:nishantchaudhary0512@gmail.com" className="press" style={primaryButton}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
              ><FaPaperPlane style={{ fontSize: "13px" }} /> Email me</a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaLinkedinIn style={{ fontSize: "14px" }} /> LinkedIn
              </a>
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaFileAlt style={{ fontSize: "13px" }} /> Resume
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaGithub style={{ fontSize: "14px" }} /> GitHub
              </a>
            </div>

            <Signature />
          </div>
        </section>

        <section id="about" style={{
          padding: `${sectionPy} ${sectionPx}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading>About</SectionHeading>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: isMobile ? "24px" : "clamp(28px, 3vw, 36px)",
              fontWeight: 500, color: t.text,
              lineHeight: 1.25, letterSpacing: "-0.5px",
              maxWidth: "820px", margin: "0 0 16px 0",
            }}>
              Building systems that make people more capable.
            </p>
          </FadeInSection>

          <FadeInSection delay={0.2}>
            <div style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
              gap: isMobile ? "24px" : "48px",
            }}>
              <div>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "16px" : "18px", color: t.text,
                  lineHeight: 1.75, margin: "0 0 20px 0", fontWeight: 400,
                  borderLeft: `1px solid ${t.borderHover}`,
                  paddingLeft: isMobile ? "16px" : "24px",
                }}>
                  I've always been drawn to problems where technology can remove friction and help people do their best work. That curiosity has shaped every stage of my journey, from building medical imaging and AR/VR tools for surgical planning at <span style={{ color: t.text }}>Tata Consultancy Services</span>, to modernizing enterprise platforms at <span style={{ color: t.text }}>Nomura</span>, and most recently as a <span style={{ color: t.text }}>Forward Deployed AI Engineer Intern at ORIX</span>. At ORIX, I partnered directly with business teams to understand their workflows and turn their requirements into AI products through rapid prototypes, demos, feedback, iteration, and final delivery. My work spans document intelligence, Retrieval-Augmented Generation, natural-language analytics, and the cloud and data workflows that make those products dependable.
                </p>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                  lineHeight: 1.85, margin: 0,
                }}>
                  Currently I'm pursuing a Master's in Computer Science at Indiana University Bloomington while exploring the intersection of <span style={{ color: t.text }}>AI, distributed systems, and developer infrastructure</span>. I enjoy building software where machine learning, cloud infrastructure, and thoughtful engineering come together, not as isolated technologies but as dependable systems that people can trust every single day.
                </p>
              </div>
              <div>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                  lineHeight: 1.85, margin: "0 0 20px 0",
                }}>
                  What excites me most is not simply using the latest technology. It's understanding a problem deeply enough to build the right solution. Whether that means shrinking a process from weeks to minutes, designing <span style={{ color: t.text }}>production-ready RAG pipelines</span>, or creating tools that help engineers evaluate and ship LLMs with confidence, I love turning complex ideas into products that deliver <span style={{ color: t.text }}>measurable impact</span>.
                </p>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                  lineHeight: 1.85, margin: 0,
                }}>
                  That same curiosity carries well beyond my day-to-day work. I'm constantly experimenting with new AI systems, competing in hackathons, mentoring aspiring developers, and building side projects that push me to learn something new. I believe the best engineers <span style={{ color: t.text }}>never stop learning</span>, and every project, whether at work or on a weekend, is another chance to build something useful and leave the people who use it a little better off than before.
                </p>
              </div>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
              gap: isMobile ? "28px 16px" : "24px",
              marginTop: isMobile ? "48px" : "72px",
            }}>
              <StatCard value={2} suffix="+" label="Years Industry Experience" isMobile={isMobile} />
              <StatCard value={85} suffix="K+" label="Documents Indexed" isMobile={isMobile} />
              <StatCard value={100} suffix="+" label="Engineering Hours Saved" isMobile={isMobile} />
              <StatCard value={91} suffix="%" label="API Cost Reduction" isMobile={isMobile} />
            </div>
          </FadeInSection>
        </section>

        <section id="experience" style={{
          padding: `${sectionPy} ${sectionPx}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading note="2023 – 2026">Experience</SectionHeading>
          </FadeInSection>

          <div className="xp-list" style={{
            display: "flex", flexDirection: "column", borderTop: `1px solid ${t.border}`,
            position: "relative", paddingLeft: isMobile ? "22px" : "36px",
          }}>
            <span aria-hidden="true" style={{
              position: "absolute", left: isMobile ? "4px" : "10px", top: 0, bottom: 0,
              width: "1px", background: t.border,
            }} />
            <span aria-hidden="true" className="xp-fill" style={{
              position: "absolute", left: isMobile ? "3.5px" : "9.5px", top: 0, bottom: 0,
              width: "2px", background: t.accent, transformOrigin: "top",
            }} />
            <FadeInSection delay={0.1}>
              <div style={{ position: "relative" }}>
                <TimelineCard
                  role="Forward Deployed AI Engineer Intern" company="ORIX"
                  period="May 2026 - August 2026" location="Remote, USA"
                  tech="Azure AI Search, Azure AI Document Intelligence, Azure Logic Apps, Azure Functions, Azure Databricks, Databricks Genie, Python, SQL, RAG, LLMs"
                  bullets={[
                    "Partnered directly with operations, lending, and loan portfolio teams to understand business workflows, gather requirements, define edge cases, and own each AI product from discovery and architecture through demos, testing, feedback, and final delivery.",
                    "Built and demoed Logic Apps and Document Intelligence agents directly with lending teams, saving 300+ analyst hours on 1,850+ loan notices and cutting T12 reconciliation of 30-50 page files from 14-20 minutes to under 2 minutes.",
                    "Architected and shipped an event-driven Azure document intelligence platform processing 300-400 documents daily into an 85,000+ document knowledge base using Logic Apps, Functions, AI Document Intelligence, Blob Storage, MarkItDown, semantic chunking, metadata enrichment, and Azure AI Search, powering ingestion for 7 company-wide hybrid-search RAG chatbots.",
                    "Designed and iteratively refined a Retrieval-Augmented Generation agent with business users using hybrid vector and keyword retrieval, reranking, prompt orchestration, and source-grounded responses, replacing manual document search for operations teams, and prototyped SharePoint permission-aware retrieval.",
                    "Built and delivered a natural-language analytics layer with Azure Databricks and Databricks Genie agents that translates plain-English questions into SQL over millions (1M+) of loan portfolio rows, reducing query authoring time from 10 minutes to under 20 seconds and returning self-service answers and visualizations.",
                    "Built a governance notebook that auto-fixed 13,476 naming violations across 66,843 objects.",
                    "Completed the supporting workflows required for reliable delivery, including scheduled Databricks refreshes, usage and billing datasets, Power BI-ready views, dashboards, governed access, SharePoint and Azure Data Factory pipelines, index maintenance, environment migrations, model upgrades, and production fixes.",
                  ]}
                />
              </div>
            </FadeInSection>

            <FadeInSection delay={0.2}>
              <div style={{ position: "relative" }}>
                <TimelineCard
                  role="Software Engineer" company="Nomura Holdings"
                  period="July 2024 - July 2025" location="Mumbai, India"
                  tech="Java, Spring Boot, React.js, Node.js, Python, Neo4j, Docker, Kubernetes"
                  bullets={[
                    "Owned the Angular to React migration of a 40+ page enterprise portal, re-architecting state management and caching to cut page load time by 84% for 200+ daily users across global desks.",
                    "Built Java Spring Boot microservices and REST APIs for Nomura's internal developer platform, delivering an auto-onboarding service that reduced application setup from 3 weeks to 5 minutes, saving 100+ engineering hours per team.",
                    "Modeled 100+ production applications and their dependencies as a Neo4j graph, then optimized graph traversal and Python batch processing to reduce API latency by 20% at enterprise scale.",
                    "Launched an AI assistant over the graph alongside a rebuilt admin console with usage analytics and monitoring, giving platform owners self-serve visibility across the application estate.",
                  ]}
                />
              </div>
            </FadeInSection>

            <FadeInSection delay={0.3}>
              <div style={{ position: "relative" }}>
                <TimelineCard
                  role="Software Developer Intern" company="Nomura Holdings"
                  period="January 2024 - June 2024" location="Mumbai, India"
                  tech="Java, Pact Broker, CI/CD, React.js"
                  bullets={[
                    "Authored unit and integration suites for Java APIs and introduced Pact Broker contract testing across services, lifting coverage from 48% to 83% and catching breaking changes before release.",
                    "Rebuilt the portal as 20+ reusable components, adopted as the shared design layer by teams serving 1,000+ users.",
                  ]}
                />
              </div>
            </FadeInSection>

            <FadeInSection delay={0.4}>
              <div style={{ position: "relative" }}>
                <TimelineCard
                  role="Software Developer Intern" company="Tata Consultancy Services"
                  period="May 2023 - July 2023" location="Pune, India"
                  tech="Python, PyTorch, OpenCV, FastAPI, React.js, Blender"
                  bullets={[
                    "Trained a medical imaging pipeline over MRI/CT volumes spanning enhancement, segmentation, feature extraction, tumor localization, and stage classification, reaching 98.5% detection accuracy on lesions down to 2-3 mm.",
                    "Reconstructed the nasal cavity in Blender across 22 anatomical regions and served an AR/VR particle-trajectory simulator through FastAPI to a React interface in under 15 seconds, scoring drug deposition at predicted tumor sites 70% faster than the synchronous build.",
                  ]}
                />
              </div>
            </FadeInSection>
          </div>
        </section>

        <section id="achievement" style={{
          padding: `${sectionPy} ${sectionPx}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading note="Nomura Holdings, NCD2.0">Proudest achievement</SectionHeading>
          </FadeInSection>

          <FadeInSection delay={0.15}>
            <div style={{
              position: "relative",
              padding: isMobile ? "28px 20px" : "48px",
              borderRadius: isMobile ? "16px" : "24px",
              border: `1px solid ${t.border}`,
              background: t.cardBg,
              overflow: "hidden",
            }}>


              <h3 className="ach-head" aria-label="Turned a 5-10 day manual process into a 10-second automation." style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: isMobile ? "24px" : "34px", fontWeight: 700, color: t.text,
                margin: "0 0 32px 0", lineHeight: 1.2, letterSpacing: "-0.5px",
              }}>
                {["Turned a 5-10 day manual process", "into a 10-second automation."].map((line, li) => (
                  <span key={li} aria-hidden="true" style={{ display: "block" }}>
                    {line.split(" ").map((w, wi, arr) => (
                      <span key={wi}>
                        <span className="ach-word" style={{ display: "inline-block" }}>{w}</span>
                        {wi < arr.length - 1 ? " " : null}
                      </span>
                    ))}
                  </span>
                ))}
              </h3>

              <div style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                gap: isMobile ? "24px" : "40px",
              }}>
                <div>
                  <h4 style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: "12px", color: t.textMuted,
                    letterSpacing: "0.5px",
                    margin: "0 0 12px 0", fontWeight: 400,
                  }}>The challenge</h4>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                    lineHeight: 1.8, margin: "0 0 16px 0",
                  }}>
                    My manager assigned me to help an Executive Director from another team onboard all their products onto Nomura's NCD2.0 CI/CD Pipeline, a platform most teams weren't even aware of. Each project required manual code changes in Java/Python and creating custom YAML configuration files tailored to each project's requirements.
                  </p>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                    lineHeight: 1.8, margin: 0,
                  }}>
                    For a full team's portfolio, this manual process would have taken 5-10 days of tedious, repetitive work.
                  </p>
                </div>

                <div>
                  <h4 style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: "12px", color: t.textMuted,
                    letterSpacing: "0.5px",
                    margin: "0 0 12px 0", fontWeight: 400,
                  }}>My solution</h4>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                    lineHeight: 1.8, margin: "0 0 16px 0",
                  }}>
                    Instead of manually onboarding each project, I collaborated with the NCD2.0 pipeline team, learned the system inside-out, and built a full automation script from scratch. Users could onboard a single project via a simple form (5-7 dropdowns) or bulk-onboard via CSV, just fill it in and hit enter.
                  </p>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: isMobile ? "14px" : "15px", color: t.textSecondary,
                    lineHeight: 1.8, margin: 0,
                  }}>
                    What took 5-10 days now happened in ~10 seconds per project. I came up with this idea entirely on my own, took 100% ownership of implementation, and every piece of feedback was overwhelmingly positive.
                  </p>
                </div>
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr 1fr 1fr",
                gap: isMobile ? "16px" : "24px",
                marginTop: "32px",
                padding: isMobile ? "20px 16px" : "24px",
                borderRadius: "12px",
                background: mode === "dark" ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.5)",
                border: `1px solid ${t.border}`,
              }}>
                {[
                  { icon: "clock", before: "5-10 days", after: "~10 seconds", label: "Per Project" },
                  { icon: "brain", before: "Manual YAML", after: "Smart Form", label: "5-7 Fields" },
                  { icon: "box", before: "One-by-one", after: "CSV Bulk", label: "Mass Onboard" },
                  { icon: "star", before: "Assigned task", after: "Self-initiated", label: "100% Ownership" },
                ].map((m, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <div style={{ marginBottom: "8px" }}>{{
                      clock: <ClockIcon size={isMobile ? 22 : 28} />,
                      brain: <BrainIcon size={isMobile ? 22 : 28} />,
                      box: <BoxIcon size={isMobile ? 22 : 28} />,
                      star: <StarBadgeIcon size={isMobile ? 22 : 28} />,
                    }[m.icon]}</div>
                    <div style={{
                      fontFamily: "'IBM Plex Sans', sans-serif",
                      fontSize: "10px", color: t.textMuted,
                      textDecoration: "line-through", marginBottom: "4px",
                    }}>{m.before}</div>
                    <div style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: isMobile ? "14px" : "16px", fontWeight: 700, color: t.accent,
                    }}>{m.after}</div>
                    <div style={{
                      fontFamily: "'IBM Plex Sans', sans-serif",
                      fontSize: "10px", color: t.textMuted, marginTop: "4px",
                      letterSpacing: "0.5px",
                    }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </FadeInSection>
        </section>

        <section id="projects" style={{
          padding: `${sectionPy} ${sectionPx}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading note="2023 – 2026">Selected projects</SectionHeading>
          </FadeInSection>

          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
            gap: "24px",
          }}>
            <FadeInSection delay={0.1}>
              <ProjectCard title="SelfHealAPI - SDK Upgrade Auto-Repair"
                date="November 2026" link="https://github.com/Nishant2306/SelfHealAPI"
                tech="TypeScript, Node.js, TypeScript Compiler API, Gemini, Ollama" icon={(props) => <WrenchIcon {...props} />} gradient={t.accent2}
                bullets={[
                  "Auto-repairs code broken by SDK upgrades, flagging breaking changes across 48 major releases of popular SDKs (Stripe, OpenAI, Anthropic, Slack) by diffing the published type declarations of 8,486 exported APIs.",
                  "Repaired 79% of 108 synthetic apps verified by hidden oracle tests, pairing deterministic rules (zero wrong fixes) with a Gemini step gated by typecheck, tests, and build, after detecting 50/50 planted changes and 965/965 affected call sites.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <ProjectCard title="Talos - Agentic UI Automation"
                date="August 2026" link="https://github.com/Nishant2306/meridian-agent-hands"
                tech="TypeScript, Node.js, Playwright, Claude API" icon={(props) => <CursorIcon {...props} />} gradient={t.accent}
                bullets={[
                  "AI agent that learns a task in no-API legacy banking software once (8 steps), then replays it as a versioned, hashed recipe with 0 model calls in 1.8 s, so production runs are fast, repeatable, and auditable.",
                  "Built to be safe for banks: irreversible actions are always blocked, PII is pseudonymized, unexpected screens hand off to a human on the same live session, and replays survive UI changes via accessibility-tree locators, verified by 546 tests.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.1}>
              <ProjectCard title="Relay - LLM Cost Gateway"
                date="July 2026" link="https://github.com/Nishant2306/relay"
                live="https://nishant2306.github.io/relay/"
                tech="Python, FastAPI, Redis Stack, PostgreSQL, Prometheus, Docker" icon={(props) => <RocketIcon {...props} />} gradient={t.accent}
                bullets={[
                  "OpenAI-compatible LLM gateway with local-embedding semantic caching (95% hit rate, 2.5% false hits on an 80-pair holdout) and complexity-based model routing, cutting simulated API spend 91% over 67k-request load tests.",
                  "Lua token-bucket rate limiting, per-team budgets, and circuit-breaker failover that held zero dropped requests through provider-outage drills, serving 12.8k requests through a 3-minute provider outage with zero client-visible errors at 3.6 ms p50 overhead, tracked in Prometheus and Grafana.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <ProjectCard title="Argus - LLM Eval Platform"
                date="May 2026" link="https://github.com/Nishant2306/argus"
                live="https://nishant2306.github.io/argus/"
                tech="Python, Anthropic Claude API, FastAPI, PostgreSQL, pgvector, Docker, Streamlit, GitHub Actions, HDBSCAN" icon={(props) => <StarBadgeIcon {...props} />} gradient={t.accent2}
                bullets={[
                  "End-to-end tracing for multi-step LLM chains across 1.6k+ pipeline runs, auto-mining production traces into eval datasets via HDBSCAN clustering plus LLM labeling, adding 143 cases at 92% verified precision.",
                  "80-case adversarial benchmark with a six-flag safety judge and a paired McNemar CI gate that flagged every injected prompt regression before merge, backed by a root-cause analyzer at 81% step-identification accuracy.",
                  "Validated a prompt rewrite through the gate that lifted the gated pass rate from 28.7% to 46.3% (p = 0.008).",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.1}>
              <ProjectCard title="Cue - AI Workspace Agent"
                date="February 2026" link="https://github.com/Siriapps/Cue"
                tech="Gemini, React, MongoDB Atlas, Model Context Protocol" icon={(props) => <BrainIcon {...props} />} gradient={t.accent}
                bullets={[
                  "Chrome extension pairing Gemini with MongoDB Atlas to forecast a user's next five tasks from browsing history, surfaced through a real-time React dashboard.",
                  "Model Context Protocol (MCP) integration orchestrating actions across 9+ Google Workspace tools, plus a multimodal scribe producing meeting summaries and highlight reels.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <ProjectCard title="DIVDASH"
                date="October 2023" link="https://github.com/Nishant2306/DiveDash"
                tech="React.js, Node.js, Firebase, TensorFlow, AWS Bedrock" icon={(props) => <ChartIcon {...props} />} gradient={t.accent2}
                bullets={[
                  "Diversity & Inclusion metrics dashboard with AWS Bedrock for generative AI insights and NLP-powered summaries.",
                  "Real-time tracking and multilingual visualizations that improved decision-making speed by 30%.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.1}>
              <ProjectCard title="DISHA"
                date="August 2024" link="https://github.com/satty26/disha"
                tech="Dart, Flutter, AWS SageMaker, Android Studio" icon={(props) => <GradCapIcon {...props} />} gradient="#FFD700"
                bullets={[
                  "Android and web platform connecting 2,000+ students with 500+ professionals using ML models on AWS SageMaker.",
                  "Students posted 5,000+ questions and received multimedia responses from verified experts across domains.",
                ]}
              />
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <ProjectCard title="AID - Assistive Interface for the Deaf"
                date="January 2023"
                tech="Flutter, TensorFlow, Firebase, Blender" icon={(props) => <HandSignIcon {...props} />} gradient="#00d4ff"
                bullets={[
                  "Android app using Flutter, Firebase, and TensorFlow to assist the hearing impaired in public settings.",
                  "Speech-to-sign ML model with 92% accuracy, converting voice to real-time animated hand gestures via Blender.",
                ]}
              />
            </FadeInSection>
          </div>
        </section>

        <section id="skills" style={{
          padding: `${sectionPy} ${sectionPx}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading>Skills &amp; tools</SectionHeading>
          </FadeInSection>

          {skillCategories.map((cat, ci) => (
            <FadeInSection key={ci} delay={ci * 0.15}>
              <div style={{ marginBottom: "40px" }}>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "14px", color: t.textSecondary,
                  letterSpacing: "0", marginBottom: "16px",
                }}>{cat.title}</div>
                <div className="chip-group" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  {cat.skills.map((skill, si) => (
                    <SkillOrb key={si} name={skill.name} color={skill.color} isMobile={isMobile} />
                  ))}
                </div>
              </div>
            </FadeInSection>
          ))}
        </section>

        <section id="education" style={{
          padding: `60px ${sectionPx} ${sectionPy}`,
          maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading note="2020 – 2027">Education</SectionHeading>
          </FadeInSection>

          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
            gap: "24px",
          }}>
            <FadeInSection delay={0.1}>
              <div style={{
                padding: isMobile ? "24px 20px" : "32px",
                borderRadius: "16px",
                border: `1px solid ${t.border}`, background: t.cardBg,
              }}>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "13px", color: t.accent,
                  letterSpacing: "0", marginBottom: "8px",
                }}>August 2025 - May 2027</div>
                <h3 style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: isMobile ? "18px" : "20px", fontWeight: 700, color: t.text,
                  margin: "0 0 4px 0",
                }}>Indiana University Bloomington</h3>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "13px" : "14px", color: t.textSecondary,
                }}>Master of Science in Computer Science, GPA 3.76/4.0</div>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "11px", color: t.textMuted, marginTop: "4px",
                }}>Bloomington, Indiana</div>
              </div>
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <div style={{
                padding: isMobile ? "24px 20px" : "32px",
                borderRadius: "16px",
                border: `1px solid ${t.border}`, background: t.cardBg,
              }}>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "13px", color: t.accent,
                  letterSpacing: "0", marginBottom: "8px",
                }}>December 2020 - May 2024</div>
                <h3 style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: isMobile ? "18px" : "20px", fontWeight: 700, color: t.text,
                  margin: "0 0 4px 0",
                }}>IIIT Pune</h3>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: isMobile ? "13px" : "14px", color: t.textSecondary,
                }}>B.Tech in Computer Science & Engineering, GPA 8.04/10</div>
                <div style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: "11px", color: t.textMuted, marginTop: "4px",
                }}>Pune, India</div>
              </div>
            </FadeInSection>
          </div>
        </section>

        <section id="contact" style={{
          padding: `${sectionPy} ${sectionPx} 80px`,
          maxWidth: "1100px",
          margin: "0 auto", position: "relative", zIndex: 2,
        }}>
          <FadeInSection>
            <SectionHeading>Get in touch</SectionHeading>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: isMobile ? "17px" : "21px", color: t.textSecondary,
              maxWidth: "560px", margin: "0 0 32px", lineHeight: 1.55,
            }}>
              I'm always open to exciting opportunities, collaborations, and conversations about tech.
            </p>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <a href="mailto:nishantchaudhary0512@gmail.com" className="press" style={{ ...primaryButton, wordBreak: "break-all" }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
              ><FaEnvelope style={{ fontSize: "14px", flexShrink: 0 }} /> nishantchaudhary0512@gmail.com</a>
              <a href="tel:+19309044657" className="press" style={quietButton} {...hoverQuiet}>
                <FaPhoneAlt style={{ fontSize: "13px" }} /> +1 (930) 904-4657
              </a>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "10px" }}>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaLinkedinIn style={{ fontSize: "14px" }} /> LinkedIn
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaGithub style={{ fontSize: "14px" }} /> GitHub
              </a>
              <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="press" style={quietButton} {...hoverQuiet}>
                <FaFileAlt style={{ fontSize: "13px" }} /> Resume
              </a>
            </div>
          </FadeInSection>

          <div style={{
            marginTop: isMobile ? "80px" : "120px",
            paddingTop: "40px",
            borderTop: `1px solid ${t.border}`,
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: isMobile ? "8px" : "0",
          }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px", color: t.textMuted, letterSpacing: "1px",
            }}>
              © 2026 Nishant Chaudhary ·{" "}
              <a href="/privacy.html" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: "3px" }}>Privacy</a>
            </div>
            {!isMobile && (
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "10px", color: t.textMuted, letterSpacing: "1px",
              }}>
                press <span style={{ color: t.accent }}>`</span> for terminal · <span style={{ color: t.accent }}>ctrl+k</span> to navigate
              </div>
            )}
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px", color: t.textMuted, letterSpacing: "1px",
            }}>Designed &amp; built by Nishant Chaudhary</div>
          </div>
        </section>
      </div>
    </ThemeContext.Provider>
  );
}