"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SKILLS, Skill } from "@/lib/skills";
import { PROJECTS, Project } from "@/lib/projects";
import SkillIcon from "@/components/SkillIcon";
import { useSkills } from "./SkillsContext";

export default function SkillProjectPreview() {
  const router = useRouter();
  const { selectedSkill, setHoveredProject } = useSkills();
  const [projectIndex, setProjectIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // When selected (clicked) skill changes, reset projectIndex to 0
  useEffect(() => {
    setProjectIndex(0);
  }, [selectedSkill]);

  const currentSkill: Skill | undefined = selectedSkill
    ? SKILLS.find((s) => s.name === selectedSkill)
    : undefined;

  const matchingProjects: Project[] = currentSkill
    ? PROJECTS.filter((p) => p.stack.includes(currentSkill.icon))
    : [];

  const hasMatches = matchingProjects.length > 0;
  const currentProject: Project = hasMatches
    ? matchingProjects[projectIndex % matchingProjects.length]
    : PROJECTS[0]; // Default to flagship MessPro

  const handleNextProject = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextIdx = (projectIndex + 1) % matchingProjects.length;
    setProjectIndex(nextIdx);
    const nextProj = matchingProjects[nextIdx];
    if (isHovered && nextProj) {
      setHoveredProject(nextProj.id);
    }
  };

  const handlePrevProject = (e: React.MouseEvent) => {
    e.stopPropagation();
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
    <div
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
      aria-label={`View details for ${currentProject.name}`}
    >
      {/* Floating hover badge when mouse is over project div */}
      {isHovered && (
        <div className="preview-hover-badge font-mono" aria-hidden="true">
          Click to view all details →
        </div>
      )}

      {/* Top Header Row of Preview Card */}
      <div className="preview-card-header">
        <div className="preview-indicator">
          <span className="preview-dot-pulse" aria-hidden="true" />
          <span className="preview-tag">
            {selectedSkill
              ? hasMatches
                ? `Implementation in Project`
                : `Skill Overview`
              : `Featured Production System`}
          </span>
        </div>

        {/* Next project toggle button if more than 1 project matches */}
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
        // Honest state for skills not in the 3 featured production projects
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
              `${selectedSkill} is part of my technical toolkit, implemented in standalone tools, CLI services, and lab architectures rather than these three featured projects.`}
          </p>
          <div className="empty-skill-hint font-mono">
            Click skills like C++, Python, Express, React, Node.js, MongoDB, Redis, or AWS to preview featured systems.
          </div>
        </div>
      ) : (
        // Matched or Default project details
        <div className="preview-content-matched">
          {/* Selected Skill Context Chip */}
          {currentSkill && (
            <div className="preview-skill-context">
              <span className="context-icon">
                <SkillIcon name={currentSkill.icon} />
              </span>
              <span className="context-name font-mono">{currentSkill.name}</span>
              {currentSkill.evidence && (
                <span className="context-evidence">• {currentSkill.evidence}</span>
              )}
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

      {/* Hover prompt footer */}
      <div className="preview-hover-footer">
        <span className="hover-action-text">Click to view all details →</span>
        <span className="hover-action-arrow" aria-hidden="true">→</span>
      </div>
    </div>
  );
}
