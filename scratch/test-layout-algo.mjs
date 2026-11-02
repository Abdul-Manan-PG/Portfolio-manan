import { SKILLS, Skill } from "../lib/skills";

export interface LayoutResult {
  pos: [number, number][];
  iconSize: number;
  labels: "always" | "hover";
  photoH: number;
  mode: "sides" | "bands";
  columns?: number;
  rows?: number;
}

export interface ChipBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export function getChipBox(
  skill: Skill,
  cx: number,
  cy: number,
  iconSize: number,
  labels: "always" | "hover"
): ChipBox {
  const labelW = labels === "always" ? Math.min(88, skill.name.length * 6.4 + 4) : 0;
  const w = Math.max(iconSize, labelW);
  const h = iconSize + (labels === "always" ? 14 : 0) + 8; // 8px bob
  return {
    cx,
    cy,
    w,
    h,
    left: cx - w / 2 - 14,
    right: cx + w / 2 + 14,
    top: cy - h / 2 - 14,
    bottom: cy + h / 2 + 14,
  };
}

export function boxesOverlap(a: ChipBox, b: ChipBox): boolean {
  return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
}

export function rectOverlap(
  box: ChipBox,
  rect: { left: number; right: number; top: number; bottom: number }
): boolean {
  return !(box.right <= rect.left || box.left >= rect.right || box.bottom <= rect.top || box.top >= rect.bottom);
}

