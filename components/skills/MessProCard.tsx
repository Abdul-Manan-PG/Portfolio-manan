"use client";

import React from "react";
import type { Project } from "@/lib/projects";
import StackRail from "./StackRail";
import SystemMap from "./SystemMap";
import { useSkills } from "./SkillsContext";

interface MessProCardProps {
  project: Project;
}

export default function MessProCard({ project }: MessProCardProps) {
  const { isProjectMatchedByActiveSkill, setHoveredProject } = useSkills();
  const isMatched = isProjectMatchedByActiveSkill(project);

  const liveUrl = project.links?.live || "https://messpro.duckdns.org";

  return (
    <article
      id="project-messpro"
      className={`project-panel messpro-flagship-layout${!isMatched ? " dimmed" : ""}`}
      onMouseEnter={() => setHoveredProject(project.id)}
      onMouseLeave={() => setHoveredProject(null)}
      aria-label="MessPro flagship project details"
      data-cursor-text="EXPLORE"
    >
      <div className="messpro-flagship-grid">
        {/* Left Column: Role, Numbers, Facts, Product, Stack Rail */}
        <div className="messpro-info-col">
          <div className="project-category-tag-row">
            <span className="project-category-tag">Flagship Production Platform</span>
            {project.private && (
              <span className="private-repo-chip font-mono">Private repository</span>
            )}
          </div>

          <h3 className="project-title flagship-title">{project.name}</h3>

          {/* Role & Period line */}
          <div className="messpro-role-row font-mono">
            <span className="role-text">{project.role}</span>
            <span className="role-divider">•</span>
            <span className="period-text">{project.period}</span>
          </div>

          {/* Three proof numbers & honest scale row */}
          <div className="messpro-proof-section">
            <div className="messpro-proof-numbers">
              <div className="proof-stat-item">
                <div className="proof-number">600+</div>
                <div className="proof-label">users served</div>
              </div>
              <div className="proof-stat-item">
                <div className="proof-number">2</div>
                <div className="proof-label">hostels</div>
              </div>
              <div className="proof-stat-item">
                <div className="proof-number">2000+</div>
                <div className="proof-label">tested capacity</div>
              </div>
            </div>

            <div className="messpro-proof-caption">
              Hostels at the University of Engineering and Technology, New Campus, Kala Shah Kaku.
            </div>

            <div className="messpro-scale-row">
              <span className="scale-pill">600+ users served</span>
              <span className="scale-arrow" aria-hidden="true">→</span>
              <span className="scale-pill highlight">Tested to a capacity of 2000+</span>
            </div>
          </div>

          <p className="project-summary">{project.summary}</p>

          {/* Fact lines (max 4, one sentence each) */}
          <div className="messpro-facts-block">
            <ul className="project-facts-list">
              {project.facts.map((fact, idx) => (
                <li key={idx} className="fact-item">
                  <span className="fact-bullet" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Product block (tagline and feature chips only when provided) */}
          {project.product && project.product.features && project.product.features.length > 0 && (
            <div className="messpro-product-block">
              {project.product.tagline && (
                <p className="product-tagline">{project.product.tagline}</p>
              )}
              <div className="product-features-chips">
                {project.product.features.map((feat, idx) => (
                  <span key={idx} className="product-feature-chip">
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Stack rail with nine icons (40px) */}
          <div className="messpro-rail-row">
            <StackRail stack={project.stack} projectId={project.id} />
          </div>
        </div>

        {/* Right Column: Status Card at top, Architecture Blueprint below */}
        <div className="messpro-right-col">
          {/* Status strip */}
          <div className="messpro-status-card">
            <div className="status-live-group">
              <span className="live-dot-pulse" aria-hidden="true" />
              <span className="live-text">Live</span>
              <span className="status-sep">•</span>
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="status-domain-link"
              >
                messpro.duckdns.org
              </a>
            </div>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="visit-live-site-btn"
            >
              Visit live site <span className="btn-arrow" aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Architecture Blueprint placed in the main right area */}
          <div className="messpro-architecture-box">
            <SystemMap map={project.systemMap} title={project.name} />
          </div>
        </div>
      </div>
    </article>
  );
}
