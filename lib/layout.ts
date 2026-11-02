import { SKILLS, Skill } from "./skills";

export interface LayoutResult {
  pos: [number, number][];
  iconSize: number;
  labels: "always" | "hover";
  photoH: number;
  mode: "sides" | "bands";
  columns?: number;
  rows?: number;
}

/**
 * Computes deterministic collision-free positions for all skills around the photo anchor.
 * Returns positions relative to stage center (0, 0), conforming to Hero.tsx conventions.
 */
export function computeLayout(vw: number, vh: number, skills: Skill[] = SKILLS): LayoutResult {
  // Cue clearance: cue sits 22px from bottom, ~54px tall -> cue top is at vh/2 - 76.
  // Photo bottom must clear cue top by at least 12px -> photoH/2 <= vh/2 - 88 -> photoH <= vh - 176.
  const widthCap = vw * 0.85 * 1.5;
  const maxPhotoH = Math.min(vh * 0.8, vh - 176, widthCap, 760);

  // Try mode "sides" if viewport width >= 640px
  if (vw >= 640) {
    const sidesResult = trySidesLayout(vw, vh, skills, maxPhotoH);
    if (sidesResult) {
      return sidesResult;
    }
  }

  // Fallback to mode "bands" (phones, small tablets, or portrait views)
  return computeBandsLayout(vw, vh, skills);
}

function trySidesLayout(
  vw: number,
  vh: number,
  skills: Skill[],
  photoH: number
): LayoutResult | null {
  const photoW = photoH / 1.5;
  const photoRect = {
    left: -photoW / 2 - 14,
    right: photoW / 2 + 14,
    top: -photoH / 2 - 14,
    bottom: photoH / 2 + 14,
  };
  const cueRect = {
    left: -40,
    right: 40,
    top: vh / 2 - 76,
    bottom: vh / 2 - 22,
  };

  // 1. Balance skills between left and right by group:
  // Left: language + backend + data
  // Right: frontend + cloud
  const leftSkills: Skill[] = [];
  const rightSkills: Skill[] = [];

  for (const s of skills) {
    if (s.group === "language" || s.group === "backend" || s.group === "data") {
      leftSkills.push(s);
    } else {
      rightSkills.push(s);
    }
  }

  // If difference > 2, move whole trailing items of the larger side
  while (leftSkills.length - rightSkills.length > 2) {
    const item = leftSkills.pop()!;
    rightSkills.unshift(item);
  }
  while (rightSkills.length - leftSkills.length > 2) {
    const item = rightSkills.pop()!;
    leftSkills.unshift(item);
  }

  const leftCount = leftSkills.length;
  const rightCount = rightSkills.length;
  const maxSideCount = Math.max(leftCount, rightCount);

  // Fit loop: iconSize from 58 down to 44 by 2
  for (let iconSize = 58; iconSize >= 44; iconSize -= 2) {
    const labels: "always" | "hover" = iconSize >= 52 ? "always" : "hover";

    const sideWidth = (vw - photoW) / 2;
    const cellW = Math.max(iconSize, 76) + 28;
    const columns = Math.min(3, Math.floor((sideWidth - 24) / cellW));

    if (columns < 1) continue;

    const rows = Math.ceil(maxSideCount / columns);
    const cellH = iconSize + (labels === "always" ? 14 : 0) + 8 + 14;
    const usableHeight = vh - 2 * 76;

    // Check if rows can fit in usableHeight
    const minHeightNeeded = (rows - 0.5) * cellH;
    if (minHeightNeeded > usableHeight) {
      continue;
    }

    const rowPitch = Math.max(cellH, Math.min(usableHeight / (rows + 0.5), cellH * 1.35));

    // Place chips
    const positions: [number, number][] = new Array(skills.length);
    let allValid = true;

    // Generate positions for a side
    const placeSide = (sideSkills: Skill[], isRight: boolean) => {
      const sidePositions: [number, number][] = [];
      const count = sideSkills.length;
      const actualRows = Math.ceil(count / columns);

      // Usable column block height
      const totalBlockH = (actualRows - 0.5) * rowPitch;
      const startYBase = -totalBlockH / 2;

      for (let i = 0; i < count; i++) {
        const col = i % columns;
        const row = Math.floor(i / columns);

        // Columns hug photo: col 0 is closest to photo
        let x = photoW / 2 + 14 + cellW / 2 + col * cellW;

        // Gentle arc outward at top and bottom (bracket shape)
        const u = actualRows > 1 ? (row / (actualRows - 1) - 0.5) * 2 : 0;
        const availableXMargin = vw / 2 - 12 - (x + cellW / 2);
        const maxBulge = Math.max(0, Math.min(28, availableXMargin));
        const bulge = maxBulge * u * u;
        x += bulge;

        if (!isRight) {
          x = -x;
        }

        // Odd columns shifted down half pitch (hex-like packing)
        const yOffset = col % 2 === 1 ? rowPitch * 0.5 : 0;
        const y = startYBase + row * rowPitch + yOffset + cellH / 2;

        sidePositions.push([Math.round(x), Math.round(y)]);
      }
      return sidePositions;
    };

    const leftPos = placeSide(leftSkills, false);
    const rightPos = placeSide(rightSkills, true);

    // Map back to original skills array order
    let leftIdx = 0;
    let rightIdx = 0;
    for (let i = 0; i < skills.length; i++) {
      const s = skills[i];
      if (leftSkills.includes(s) && leftIdx < leftPos.length) {
        positions[i] = leftPos[leftIdx++];
      } else {
        positions[i] = rightPos[rightIdx++];
      }
    }

    // Validate all constraints
    const boxes: { left: number; right: number; top: number; bottom: number }[] = [];
    for (let i = 0; i < skills.length; i++) {
      const [cx, cy] = positions[i];
      const s = skills[i];
      const labelW = labels === "always" ? Math.min(88, s.name.length * 6.4 + 4) : 0;
      const w = Math.max(iconSize, labelW);
      const h = iconSize + (labels === "always" ? 14 : 0) + 8;
      const box = {
        left: cx - w / 2,
        right: cx + w / 2,
        top: cy - h / 2,
        bottom: cy + h / 2,
      };

      // 4. Inside viewport with 12px margin
      if (
        box.left < -vw / 2 + 12 ||
        box.right > vw / 2 - 12 ||
        box.top < -vh / 2 + 12 ||
        box.bottom > vh / 2 - 12
      ) {
        allValid = false;
        break;
      }

      // 3. Photo & cue overlap
      if (
        !(box.right <= photoRect.left || box.left >= photoRect.right || box.bottom <= photoRect.top || box.top >= photoRect.bottom) ||
        !(box.right <= cueRect.left || box.left >= cueRect.right || box.bottom <= cueRect.top || box.top >= cueRect.bottom)
      ) {
        allValid = false;
        break;
      }

      // 2. Chip overlap with previous chips
      for (let j = 0; j < boxes.length; j++) {
        const other = boxes[j];
        if (
          !(box.right <= other.left || box.left >= other.right || box.bottom <= other.top || box.top >= other.bottom)
        ) {
          allValid = false;
          break;
        }
      }
      if (!allValid) break;

      boxes.push(box);
    }

    if (allValid) {
      return {
        pos: positions,
        iconSize,
        labels,
        photoH,
        mode: "sides",
        columns,
        rows,
      };
    }
  }

  return null;
}

function computeBandsLayout(vw: number, vh: number, skills: Skill[]): LayoutResult {
  const iconSize = 32;
  const labels = "hover";
  const chipH = iconSize + 8; // 40px

  const topCount = Math.ceil(skills.length / 2);
  const bottomCount = skills.length - topCount;

  const topRows = [Math.ceil(topCount / 2), Math.floor(topCount / 2)];
  const bottomRows = [Math.ceil(bottomCount / 2), Math.floor(bottomCount / 2)];

  const maxInRow = Math.max(...topRows, ...bottomRows);
  const hPitch = Math.min(46, (vw - 24 - iconSize) / (maxInRow - 1));
  const vPitch = 48;

  // Top band starts 64px below top edge (-vh/2 + 64)
  const topBandStart = -vh / 2 + 64 + chipH / 2;
  // Lowest edge of top band chips (with 14px clearance)
  const topBandBottomEdge = topBandStart + (topRows.length - 1) * vPitch + chipH / 2 + 14;

  // Bottom band ends 76px above bottom (vh/2 - 76)
  const bottomBandEnd = vh / 2 - 76 - chipH / 2;
  // Highest edge of bottom band chips (with 14px clearance)
  const bottomBandTopEdge = bottomBandEnd - (bottomRows.length - 1) * vPitch - chipH / 2 - 14;

  // Photo must fit between topBandBottomEdge and bottomBandTopEdge with 14px margin
  const maxHBetweenBands = Math.max(120, bottomBandTopEdge - topBandBottomEdge - 28);

  // photo bottom must also clear cue top (vh/2 - 76) by at least 12px -> photoH <= vh - 176
  const photoH = Math.min(vh * 0.54, vw * 0.9 * 1.5, vh - 176, maxHBetweenBands);

  const positions: [number, number][] = new Array(skills.length);

  let topIdx = 0;
  let bottomIdx = 0;

  for (let i = 0; i < skills.length; i++) {
    const isTop = i % 2 === 0;

    if (isTop && topIdx < topCount) {
      // Top band
      const row = topIdx < topRows[0] ? 0 : 1;
      const colInRow = row === 0 ? topIdx : topIdx - topRows[0];
      const numInRow = topRows[row];

      const rowWidth = (numInRow - 1) * hPitch;
      const x = -rowWidth / 2 + colInRow * hPitch;
      const y = topBandStart + row * vPitch;

      positions[i] = [Math.round(x), Math.round(y)];
      topIdx++;
    } else {
      // Bottom band
      const row = bottomIdx < bottomRows[0] ? 0 : 1;
      const colInRow = row === 0 ? bottomIdx : bottomIdx - bottomRows[0];
      const numInRow = bottomRows[row];

      const rowWidth = (numInRow - 1) * hPitch;
      const x = -rowWidth / 2 + colInRow * hPitch;
      const startY = bottomBandEnd - (bottomRows.length - 1) * vPitch;
      const y = startY + row * vPitch;

      positions[i] = [Math.round(x), Math.round(y)];
      bottomIdx++;
    }
  }

  return {
    pos: positions,
    iconSize,
    labels,
    photoH: Math.round(photoH),
    mode: "bands",
    columns: 8,
    rows: 4,
  };
}

