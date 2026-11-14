"use client";

import React from "react";
import type { Project } from "@/lib/projects";
import StackRail from "./StackRail";
import SystemMap from "./SystemMap";
import { useSkills } from "./SkillsContext";

interface FastGoPanelProps {
  project: Project;
}

export default function FastGoPanel({ project }: FastGoPanelProps) {
  const { isProjectMatchedByActiveSkill, setHoveredProject } = useSkills();
  const isMatched = isProjectMatchedByActiveSkill(project);

  return (
    <article
      id="project-fastgo"
      className={`project-panel fastgo-wide-layout${!isMatched ? " dimmed" : ""}`}
      onMouseEnter={() => setHoveredProject(project.id)}
      onMouseLeave={() => setHoveredProject(null)}
      aria-label="FastGo Logistics Engine project details"
      data-cursor-text="EXPLORE"
    >
      <div className="fastgo-top-grid">
        {/* Left Column: Project Summary, Fact Bullets, Stack Rail */}
        <div className="fastgo-info-col">
          <div className="project-category-tag">High-Performance Logistics Engine</div>
          <h3 className="project-title">{project.name}</h3>

          <p className="project-summary">{project.summary}</p>

          <div className="fastgo-facts-block">
            <h4 className="facts-heading">Core Engineering Facts</h4>
            <ul className="project-facts-list">
              {project.facts.map((fact, idx) => (
                <li key={idx} className="fact-item">
                  <span className="fact-bullet" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="fastgo-rail-wrap">
            <StackRail stack={project.stack} projectId={project.id} />
          </div>

          {/* Optional Action links (rendered only when URLs present) */}
          {(project.links?.live || project.links?.source) && (
            <div className="project-links-row">
              {project.links?.live && (
                <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="proj-btn primary">
                  Live Project ↗
                </a>
              )}
              {project.links?.source && (
                <a href={project.links.source} target="_blank" rel="noopener noreferrer" className="proj-btn secondary">
                  Source Code ↗
                </a>
              )}
            </div>
          )}
        </div>

        {/* Right Column: System Architecture Map */}
        <div className="fastgo-map-col">
          <SystemMap map={project.systemMap} title={project.name} />
        </div>
      </div>
    </article>
  );
}

