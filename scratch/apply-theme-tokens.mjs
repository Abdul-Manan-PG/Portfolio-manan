import fs from "fs";

const filePath = "app/globals.css";
let css = fs.readFileSync(filePath, "utf8");

// Find index of /* THEME DEFINITIONS */
const startMarker = "/* THEME DEFINITIONS */";
const endMarker = "/* hero stage */";

const startIndex = css.indexOf(startMarker);
const endIndex = css.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.error("Markers not found! start:", startIndex, "end:", endIndex);
  process.exit(1);
}

const replacement = `/* ==========================================================================
   GRAPHITE & SIGNAL DESIGN SYSTEM
   Dark, instrument-panel aesthetic with single high-precision signal accent
   ========================================================================== */
:root {
  /* Core palette tokens from brief */
  --bg: #0A0C0F;
  --surface: #11151A;
  --surface-2: #181D24;
  --line: #242B34;
  --ink: #E9EDF1;
  --muted: #8C97A3;
  --mute: #8C97A3; /* alias for backward compatibility */
  --signal: #4DF0B4;
  --signal-dim: rgba(77, 240, 180, 0.14);
  --danger: #FF6B6B;
  --on-signal: #0A0C0F;

  /* RGB channels for alpha composition */
  --bg-rgb: 10 12 15;
  --surface-rgb: 17 21 26;
  --surface-2-rgb: 24 29 36;
  --line-rgb: 36 43 52;
  --ink-rgb: 233 237 241;
  --muted-rgb: 140 151 163;
  --signal-rgb: 77 240 180;
  --tile: #181D24;
  --tile-rgb: 24 29 36;
  --ok: #4DF0B4;

  color-scheme: dark;
  box-sizing: border-box;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

*, *::before, *::after {
  box-sizing: inherit;
  margin: 0;
}

html {
  background: var(--bg);
  color: var(--ink);
  scroll-padding-top: env(safe-area-inset-top, 0px);
  scrollbar-width: none;
  -ms-overflow-style: none;
  overflow-x: clip;
}

html::-webkit-scrollbar,
body::-webkit-scrollbar,
*::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

body {
  background: var(--bg);
  color: var(--ink);
  font: 400 16px/1.55 var(--font-body), system-ui, sans-serif;
  overflow-x: clip;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1, h2, h3, h4, h5, h6, .font-heading, .font-sans {
  font-family: var(--font-sans), system-ui, sans-serif;
  letter-spacing: -0.03em;
}

.font-body {
  font-family: var(--font-body), system-ui, sans-serif;
}

.font-mono {
  font-family: var(--font-mono), monospace;
}

/* Accessible WCAG AA focus rings */
a:focus, a:focus-visible,
button:focus, button:focus-visible,
[tabindex]:focus, [tabindex]:focus-visible {
  outline: 2px solid var(--signal) !important;
  outline-offset: 3px !important;
}

::selection {
  background: var(--signal);
  color: var(--on-signal);
}

@media (hover: hover) and (pointer: fine) {
  html.has-trail, html.has-trail * { cursor: none !important; }
  html.has-trail :is(input, textarea, [contenteditable="true"]) { cursor: text !important; }
}

/* Background Atmosphere: Subtle Grid + Instrument Glow */
.bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: var(--bg);
}

.grid {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 64px 64px,
    linear-gradient(90deg, var(--line) 1px, transparent 1px) 0 0 / 64px 64px;
  -webkit-mask: radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 80%);
  mask: radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 80%);
  opacity: 0.35;
}

.spot {
  position: absolute;
  inset: 0;
  background: radial-gradient(500px circle at var(--mx, 50%) var(--my, 40%), rgb(var(--signal-rgb) / 0.05), transparent 70%);
}

.dial, .dots, .grain, .frame {
  display: none;
  pointer-events: none;
}

`;

css = css.slice(0, startIndex) + replacement + css.slice(endIndex);
fs.writeFileSync(filePath, css, "utf8");
console.log("[SUCCESS] Replaced old theme definitions with Graphite & Signal tokens in globals.css!");
