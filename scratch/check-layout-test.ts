import { SKILLS, Skill } from "../lib/skills";
import { computeLayout } from "./test-layout-algo";

const VIEWPORTS: [number, number][] = [
  [1920, 1080],
  [1680, 1050],
  [1536, 864],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 740],
  [320, 640],
];

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

function getChipBox(skill: Skill, cx: number, cy: number, iconSize: number, labels: "always" | "hover"): Box {
  const labelW = labels === "always" ? Math.min(88, skill.name.length * 6.4 + 4) : 0;
  const w = Math.max(iconSize, labelW);
  const h = iconSize + (labels === "always" ? 14 : 0) + 8; // 8px bob travel
  return {
    cx,
    cy,
    left: cx - w / 2,
    right: cx + w / 2,
    top: cy - h / 2,
    bottom: cy + h / 2,
  };
}

function intersects(a: Box, b: Box): boolean {
  return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
}

function boxDistance(a: Box, b: Box): number {
  const dx = Math.max(0, a.left - b.right, b.left - a.right);
  const dy = Math.max(0, a.top - b.bottom, b.top - a.bottom);
  return Math.hypot(dx, dy);
}

console.log("--------------------------------------------------------------------------------------------------");
console.log(
  `| ${"Viewport".padEnd(12)} | ${"Mode".padEnd(6)} | ${"Icon".padEnd(5)} | ${"Labels".padEnd(7)} | ${"Grid".padEnd(7)} | ${"Min Gap".padEnd(8)} | ${"Status".padEnd(6)} |`
);
console.log("--------------------------------------------------------------------------------------------------");

let allPassed = true;

for (const [vw, vh] of VIEWPORTS) {
  const res = computeLayout(vw, vh, SKILLS);

  // 1. Chip count equals SKILLS.length
  if (res.pos.length !== SKILLS.length) {
    console.error(`FAIL: ${vw}x${vh} pos length ${res.pos.length} !== ${SKILLS.length}`);
    allPassed = false;
  }

  // 5. iconSize >= 44 in sides, >= 30 in bands
  if (res.mode === "sides" && res.iconSize < 44) {
    console.error(`FAIL: ${vw}x${vh} sides iconSize ${res.iconSize} < 44`);
    allPassed = false;
  }
  if (res.mode === "bands" && res.iconSize < 30) {
    console.error(`FAIL: ${vw}x${vh} bands iconSize ${res.iconSize} < 30`);
    allPassed = false;
  }

  // Calculate photo rect and cue rect
  const photoW = res.photoH / 1.5;
  const photoRect: Box = {
    left: -photoW / 2 - 14,
    right: photoW / 2 + 14,
    top: -res.photoH / 2 - 14,
    bottom: res.photoH / 2 + 14,
    cx: 0,
    cy: 0,
  };

  const cueRect: Box = {
    left: -40,
    right: 40,
    top: vh / 2 - 76,
    bottom: vh / 2 - 22,
    cx: 0,
    cy: vh / 2 - 49,
  };

  const boxes: Box[] = [];
  let minGap = Infinity;
  let hasOverlap = false;
  let outsideViewport = false;
  let photoCueOverlap = false;

  for (let i = 0; i < SKILLS.length; i++) {
    const [cx, cy] = res.pos[i];
    const b = getChipBox(SKILLS[i], cx, cy, res.iconSize, res.labels);

    // 4. Viewport margin 12px
    if (
      b.left < -vw / 2 + 12 ||
      b.right > vw / 2 - 12 ||
      b.top < -vh / 2 + 12 ||
      b.bottom > vh / 2 - 12
    ) {
      outsideViewport = true;
    }

    // 3. Photo & Cue overlap
    if (intersects(b, photoRect) || intersects(b, cueRect)) {
      photoCueOverlap = true;
    }

    // 2. Chip overlap
    for (let j = 0; j < boxes.length; j++) {
      if (intersects(b, boxes[j])) {
        hasOverlap = true;
      }
      const dist = boxDistance(b, boxes[j]);
      if (dist < minGap) minGap = dist;
    }

    boxes.push(b);
  }

  const passed = !hasOverlap && !outsideViewport && !photoCueOverlap;
  if (!passed) allPassed = false;

  const vpStr = `${vw}x${vh}`.padEnd(12);
  const modeStr = res.mode.padEnd(6);
  const iconStr = `${res.iconSize}px`.padEnd(5);
  const lblStr = res.labels.padEnd(7);
  const gridStr = `${res.columns || 1}x${res.rows || 1}`.padEnd(7);
  const gapStr = `${minGap.toFixed(1)}px`.padEnd(8);
  const statusStr = passed ? "PASS" : "FAIL";

  console.log(`| ${vpStr} | ${modeStr} | ${iconStr} | ${lblStr} | ${gridStr} | ${gapStr} | ${statusStr.padEnd(6)} |`);

  if (!passed) {
    if (hasOverlap) console.error(`  -> Overlapping chips detected`);
    if (outsideViewport) console.error(`  -> Chips exceeding 12px viewport margin`);
    if (photoCueOverlap) console.error(`  -> Chips intersecting photo or cue rect`);
  }
}

console.log("--------------------------------------------------------------------------------------------------");
if (!allPassed) {
  process.exit(1);
} else {
  console.log("All 13 viewports passed layout checks with 0 collisions!");
}

