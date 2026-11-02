import { ICONS, type IconDef, type IconKey } from "@/lib/skill-icons";

/** Renders a skill logo in currentColor at 100% of its container (the .ico box). */
export default function SkillIcon({ name }: { name: IconKey }) {
  const icon: IconDef = ICONS[name];
  const paint = icon.stroke
    ? { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }
    : { fill: "currentColor" };
  return (
    <svg
      viewBox={icon.viewBox}
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      {...paint}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

