"use client";

import React, { useRef, useEffect } from "react";
import { SKILLS, Skill, Group } from "@/lib/skills";
import SkillIcon from "@/components/SkillIcon";
import { useSkills } from "./SkillsContext";
import SkillProjectPreview from "./SkillProjectPreview";

interface GroupMeta {
  key: Group;
  label: string;
}

const GROUPS: GroupMeta[] = [
  { key: "language", label: "Languages" },
  { key: "backend", label: "Backend" },
  { key: "data", label: "Data" },
  { key: "frontend", label: "Frontend and mobile" },
  { key: "cloud", label: "Cloud and DevOps" },
];

export default function SkillIndex() {
  const {
    activeSkill,
    selectedSkill,
    hoveredProject,
    setHoveredSkill,
    toggleSelectedSkill,
    clearSelection,
    isSkillHighlightedByHoveredProject,
    readoutText,
  } = useSkills();

  const containerRef = useRef<HTMLDivElement>(null);

  // Handle global Escape key to clear sticky skill selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearSelection();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [clearSelection]);

  // Arrow key navigation within skill buttons
  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, skillName: string) => {
    if (e.key === "Escape") {
      e.preventDefault();
      clearSelection();
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleSelectedSkill(skillName);
      return;
    }

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>("button[data-skill-btn]");
      if (!buttons || buttons.length === 0) return;

      const btnArray = Array.from(buttons);
      const currentIndex = btnArray.indexOf(e.currentTarget);
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;
      if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % btnArray.length;
      if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + btnArray.length) % btnArray.length;
      if (e.key === "ArrowDown") nextIndex = Math.min(btnArray.length - 1, currentIndex + 6);
      if (e.key === "ArrowUp") nextIndex = Math.max(0, currentIndex - 6);

      btnArray[nextIndex]?.focus();
    }
  };

  return (
    <section className="skill-index-container" aria-label="Skills and Technologies Index" ref={containerRef}>
      <div className="skill-index-layout">
        {/* Left Column: Skills Groups */}
        <div className="groups-wrapper">
          {GROUPS.map((group) => {
            const groupSkills = SKILLS.filter((s) => s.group === group.key);

            return (
              <div
                key={group.key}
                className="skill-group-block"
                aria-label={group.label}
              >
                <h3 className="group-caption">{group.label}</h3>
                <div className="group-skills-grid">
                  {groupSkills.map((s) => {
                    const isSelected = selectedSkill === s.name;
                    const isTargetSkill = activeSkill === s.name;
                    const isProjectHighlighted = isSkillHighlightedByHoveredProject(s.icon);
                    const isDimmed =
                      (hoveredProject !== null && !isProjectHighlighted) ||
                      (activeSkill !== null && !isTargetSkill && hoveredProject === null);

                    return (
                      <button
                        key={s.name}
                        type="button"
                        data-skill-btn
                        className={`skill-btn${isSelected ? " selected" : ""}${
                          isProjectHighlighted ? " project-highlighted" : ""
                        }${isDimmed ? " dimmed" : ""}`}
                        aria-pressed={isSelected}
                        aria-label={`${s.name} (${group.label})`}
                        onMouseEnter={() => setHoveredSkill(s.name)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        onFocus={() => setHoveredSkill(s.name)}
                        onBlur={() => setHoveredSkill(null)}
                        onClick={() => toggleSelectedSkill(s.name)}
                        onKeyDown={(e) => handleSkillKeyDown(e, s.name)}
                      >
                        <div className="skill-btn-icon" style={{ ["--c" as string]: s.color }}>
                          <SkillIcon name={s.icon} />
                        </div>
                        <span className="skill-btn-name">{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Interactive Project Preview Card */}
        <div className="preview-wrapper">
          <SkillProjectPreview />
        </div>
      </div>

      {/* One-line readout line */}
      <div className="skill-readout-bar" aria-live="polite" role="status">
        <span className="readout-pulse" />
        <span className="readout-text">{readoutText}</span>
      </div>
    </section>
  );
}

