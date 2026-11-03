"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SKILLS, Skill } from "@/lib/skills";
import { ALL_JOURNEY_PROJECTS, JourneyProject } from "@/lib/projects";
import SkillIcon from "@/components/SkillIcon";
import { useSkills } from "./SkillsContext";

export default function SkillProjectPreview() {
  const router = useRouter();
  const { selectedSkill, setHoveredProject } = useSkills();
  const [projectIndex, setProjectIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // When clicked/selected skill changes, reset pagination to 0
  useEffect(() => {
    setProjectIndex(0);
  }, [selectedSkill]);

  const currentSkill: Skill | undefined = selectedSkill
    ? SKILLS.find((s) => s.name === selectedSkill)
    : undefined;

  // Match against all 16 journey projects
  const matchingProjects: JourneyProject[] = currentSkill
    ? ALL_JOURNEY_PROJECTS.filter((p) => p.stack.includes(currentSkill.icon))
    : [];

  const hasMatches = matchingProjects.length > 0;
  const currentProject: JourneyProject = hasMatches
    ? matchingProjects[projectIndex % matchingProjects.length]
    : ALL_JOURNEY_PROJECTS[0]; // Default to MessPro flagship

  const handleNextProject = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (matchingProjects.length <= 1) return;
    const nextIdx = (projectIndex + 1) % matchingProjects.length;
    setProjectIndex(nextIdx);
    const nextProj = matchingProjects[nextIdx];
    if (isHovered && nextProj) {
      setHoveredProject(nextProj.id);
    }
  };

  const handlePrevProject = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (matchingProjects.length <= 1) return;
    const prevIdx = (projectIndex - 1 + matchingProjects.length) % matchingProjects.length;
    setProjectIndex(prevIdx);
    const prevProj = matchingProjects[prevIdx];
    if (isHovered && prevProj) {
      setHoveredProject(prevProj.id);
    }
  };

  const handleProjectClick = () => {
    const targetId = hasMatches ? `project-${currentProject.id}` : `project-messpro`;
    router.push(`/projects#${targetId}`);
  };

  return (
    <aside
      className={`skill-preview-card${isHovered ? " is-hovered" : ""}`}
      onClick={handleProjectClick}
      onMouseEnter={() => {
        setIsHovered(true);
        setHoveredProject(currentProject.id);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredProject(null);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleProjectClick();
        }
      }}
      aria-label={`View full details for ${currentProject.name}`}
    >
      {/* Top Header Row */}
      <div className="preview-card-header">
        <div className="preview-indicator">
          <span className="preview-dot-pulse" aria-hidden="true" />
          <span className="preview-tag font-mono">
            {selectedSkill
              ? hasMatches
                ? `Implementation: ${currentSkill?.name}`
                : `Skill Overview`
              : `Flagship Production System`}
          </span>
        </div>

        {/* Prev / Next Pagination controls when multiple projects use this skill */}
        {hasMatches && matchingProjects.length > 1 && (
          <div className="preview-pagination" onClick={(e) => e.stopPropagation()}>
            <span className="pagination-count font-mono">
              {(projectIndex % matchingProjects.length) + 1} of {matchingProjects.length}
            </span>
            <button
              type="button"
              className="pagination-btn"
              onClick={handlePrevProject}
              aria-label="Previous project"
              title="Previous project"
            >
              ←
            </button>
            <button
              type="button"
              className="pagination-btn next"
              onClick={handleNextProject}
              aria-label="Next project"
              title="Next project"
            >
              Next project →
            </button>
          </div>
        )}
      </div>

      {/* Main Content Body */}
      {selectedSkill && !hasMatches ? (
        <div className="preview-content-empty">
          <div className="empty-skill-head">
            {currentSkill && (
              <span className="empty-skill-icon">
                <SkillIcon name={currentSkill.icon} />
              </span>
            )}
            <h4 className="empty-skill-title">{selectedSkill}</h4>
          </div>
          <p className="empty-skill-desc">
            {currentSkill?.evidence ||
              `${selectedSkill} was learned and practiced in algorithmic challenges and lab environments.`}
          </p>
          <div className="empty-skill-hint font-mono">
            Click another skill to preview its real-world implementation.
          </div>
        </div>
      ) : (
        <div className="preview-content-matched">
          {/* Active Skill Pill Context */}
          {currentSkill && (
            <div className="preview-skill-context">
              <span className="context-icon">
                <SkillIcon name={currentSkill.icon} />
              </span>
              <span className="context-name font-mono">{currentSkill.name}</span>
              <span className="context-period font-mono">{currentProject.period}</span>
            </div>
          )}

          {/* Project Name */}
          <h4 className="preview-project-name">{currentProject.name}</h4>

          {/* Intro / Summary */}
          <p className="preview-project-summary">{currentProject.summary}</p>

          {/* Tech Stack */}
          <div className="preview-stack-section">
            <span className="preview-stack-label font-mono">TECH STACK:</span>
            <div className="preview-stack-icons">
              {currentProject.stack.map((iconKey) => {
                const isCurrentActive = currentSkill?.icon === iconKey;
                return (
                  <div
                    key={iconKey}
                    className={`preview-stack-pill${isCurrentActive ? " active-match" : ""}`}
                    title={iconKey}
                  >
                    <span className="stack-pill-icon">
                      <SkillIcon name={iconKey} />
                    </span>
                    <span className="stack-pill-name">{iconKey}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Hover action banner at bottom of card */}
      <div className="preview-hover-footer">
        <span className="hover-action-text font-mono">Click to view all details in Projects</span>
        <span className="hover-action-arrow" aria-hidden="true">→</span>
      </div>
    </aside>
  );
}
