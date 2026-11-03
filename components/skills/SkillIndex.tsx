"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { SKILLS, Skill, Group } from "@/lib/skills";
import { CHAPTERS, THREADS, formatMonthYear } from "@/lib/story";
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
    readoutInfo,
    readoutText,
  } = useSkills();

  const [viewMode, setViewMode] = useState<"group" | "timeline">("group");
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

  // Timeline columns computed from CHAPTERS + THREADS
  const timelineColumns = useMemo(() => {
    const cols = CHAPTERS.filter((ch) => ch.unlocks.length > 0).map((ch) => ({
      id: ch.id,
      title: formatMonthYear(ch.start),
      sub: ch.title,
      skills: SKILLS.filter((s) => ch.unlocks.includes(s.name)),
    }));

    // Throughout column for THREADS
    const throughoutSkillNames = THREADS.flatMap((t) => t.skills as readonly string[]);
    cols.push({
      id: "throughout",
      title: "Throughout",
      sub: "Part of journey",
      skills: SKILLS.filter((s) => throughoutSkillNames.includes(s.name)),
    });

    return cols;
  }, []);

  // Jump to chapter in story section when "See in story" is clicked
  const handleSeeInStory = () => {
    if (!readoutInfo) return;
    const storyElem = document.getElementById("story");
    if (storyElem) {
      storyElem.scrollIntoView({ behavior: "smooth" });
    }
    window.dispatchEvent(
      new CustomEvent("see-in-story", {
        detail: { chapterId: readoutInfo.chapterId },
      })
    );
  };

  return (
    <section className="skill-index-container" aria-label="Skills and Technologies Index" ref={containerRef}>
      {/* View Toggle Bar (Group vs Timeline) */}
      <div className="skills-view-toggle-row">
        <div className="view-toggle-group" role="tablist" aria-label="Skill layout view">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "group"}
            className={`view-toggle-btn${viewMode === "group" ? " is-active" : ""}`}
            onClick={() => setViewMode("group")}
            data-cursor="hover"
          >
            Group View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "timeline"}
            className={`view-toggle-btn${viewMode === "timeline" ? " is-active" : ""}`}
            onClick={() => setViewMode("timeline")}
            data-cursor="hover"
          >
            Timeline View
          </button>
        </div>
      </div>

      {/* Main Skills Matrix & Project Implementation Preview */}
      <div className="skills-split-layout">
        <div className="skills-matrix-area">
          {viewMode === "group" ? (
            /* GROUP VIEW: 5 Categories in a clean, balanced layout */
            <div className="groups-vertical-stack">
              {GROUPS.map((group) => {
                const groupSkills = SKILLS.filter((s) => s.group === group.key);

                return (
                  <div key={group.key} className="skill-group-block" aria-label={group.label}>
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
                            data-cursor="hover"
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
          ) : (
            /* TIMELINE VIEW: Columns by unlock chapter + Throughout */
            <div className="timeline-horizontal-scroll">
              <div className="timeline-columns-wrapper">
                {timelineColumns.map((col) => (
                  <div key={col.id} className="timeline-col-block">
                    <div className="timeline-col-header font-mono">
                      <span className="timeline-col-date">{col.title}</span>
                      <span className="timeline-col-sub">{col.sub}</span>
                    </div>
                    <div className="timeline-col-skills">
                      {col.skills.map((s) => {
                        const isSelected = selectedSkill === s.name;
                        const isTargetSkill = activeSkill === s.name;
                        const isDimmed = activeSkill !== null && !isTargetSkill;

                        return (
                          <button
                            key={s.name}
                            type="button"
                            data-skill-btn
                            className={`skill-btn timeline-btn${isSelected ? " selected" : ""}${
                              isDimmed ? " dimmed" : ""
                            }`}
                            aria-pressed={isSelected}
                            aria-label={`${s.name} (${col.title})`}
                            onMouseEnter={() => setHoveredSkill(s.name)}
                            onMouseLeave={() => setHoveredSkill(null)}
                            onFocus={() => setHoveredSkill(s.name)}
                            onBlur={() => setHoveredSkill(null)}
                            onClick={() => toggleSelectedSkill(s.name)}
                            onKeyDown={(e) => handleSkillKeyDown(e, s.name)}
                            data-cursor="hover"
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
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Project Implementation Preview Card */}
        <div className="skills-preview-column">
          <SkillProjectPreview />
        </div>
      </div>

      {/* Readout bar under the index */}
      <div className="skill-readout-bar" aria-live="polite" role="status">
        <div className="readout-main-content">
          <span className="readout-pulse" />
          {readoutInfo ? (
            <div className="readout-rich-text">
              <span className="readout-date-tag font-mono">{readoutInfo.dateStr}</span>
              <span className="readout-name font-mono">{readoutInfo.skillName}</span>
              {readoutInfo.evidence && (
                <span className="readout-evidence">{readoutInfo.evidence}</span>
              )}
              {readoutInfo.builtProjects.length > 0 && (
                <span className="readout-used-in font-mono">
                  Used in: {readoutInfo.builtProjects.join(", ")}
                </span>
              )}
            </div>
          ) : (
            <span className="readout-text">{readoutText}</span>
          )}
        </div>

        {readoutInfo && (
          <button
            type="button"
            className="readout-story-action font-mono"
            onClick={handleSeeInStory}
            data-cursor="hover"
            title={`Scroll to ${readoutInfo.chapterTitle} in commit log`}
          >
            <span>See in story</span>
            <span className="action-arrow" aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </section>
  );
}
