"use client";

import React, { useEffect, useRef, useState } from "react";
import type { IconKey } from "@/lib/skill-icons";
import { SKILLS } from "@/lib/skills";
import SkillIcon from "@/components/SkillIcon";
import { useSkills } from "./SkillsContext";

interface StackRailProps {
  stack: IconKey[];
  projectId: string;
}

export default function StackRail({ stack, projectId }: StackRailProps) {
  const [hasLanded, setHasLanded] = useState(true);
  const railRef = useRef<HTMLDivElement>(null);
  const { isSkillActiveInProjects, setHoveredSkill } = useSkills();

  useEffect(() => {
    // Keep icons landed and visible
    setHasLanded(true);
  }, []);

  return (
    <div className="stack-rail-wrap" ref={railRef} aria-label="Project technologies stack">
      <div className="stack-rail-label">Tech Stack</div>
      <div className="stack-rail-icons">
        {stack.map((iconKey, idx) => {
          const skill = SKILLS.find((s) => s.icon === iconKey);
          if (!skill) return null;

          const isHighlighted = isSkillActiveInProjects(iconKey);

          return (
            <div
              key={iconKey}
              className={`rail-icon-slot${hasLanded ? " landed" : ""}${isHighlighted ? " saffron-ring" : ""}`}
              style={{
                ["--land-delay" as string]: `${idx * 90}ms`,
                ["--c" as string]: skill.color,
              }}
              onMouseEnter={() => setHoveredSkill(skill.name)}
              onMouseLeave={() => setHoveredSkill(null)}
              title={skill.name}
            >
              {/* Saffron impact ring on landing */}
              <span className="impact-ring" aria-hidden="true" />

              <div className="rail-icon-box">
                <SkillIcon name={iconKey} />
              </div>
              <span className="rail-icon-name">{skill.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

