"use client";

import React from "react";
import type { Project } from "@/lib/projects";
import ChatMock from "./ChatMock";
import StackRail from "./StackRail";
import SystemMap from "./SystemMap";
import { useSkills } from "./SkillsContext";

interface ChatPanelProps {
  project: Project;
}

export default function ChatPanel({ project }: ChatPanelProps) {
  const { isProjectMatchedByActiveSkill, setHoveredProject } = useSkills();
  const isMatched = isProjectMatchedByActiveSkill(project);

  return (
    <article
      id="project-chat"
      className={`project-panel chat-mock-layout${!isMatched ? " dimmed" : ""}`}
      onMouseEnter={() => setHoveredProject(project.id)}
      onMouseLeave={() => setHoveredProject(null)}
      aria-label="Real-Time Chat Application project details"
    >
      <div className="chat-panel-grid">
        {/* Left Column: Phone/Window Chat Mockup */}
        <div className="chat-mock-col">
          <ChatMock />
        </div>

        {/* Right Column: Summary, Stack Rail, Facts, and System Map */}
        <div className="chat-details-col">
          <div className="project-category-tag">Real-Time Networking Suite</div>
          <h3 className="project-title">{project.name}</h3>

          <p className="project-summary">{project.summary}</p>

          <ul className="project-facts-list">
            {project.facts.map((fact, idx) => (
              <li key={idx} className="fact-item">
                <span className="fact-bullet" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          <div className="chat-rail-wrap">
            <StackRail stack={project.stack} projectId={project.id} />
          </div>

          <div className="chat-map-wrap">
            <SystemMap map={project.systemMap} title={project.name} />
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
      </div>
    </article>
  );
}

