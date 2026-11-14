"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { PROJECTS, ALL_JOURNEY_PROJECTS, type JourneyProject } from "@/lib/projects";
import { SkillsProvider } from "@/components/skills/SkillsContext";
import ProjectPanel from "@/components/skills/ProjectPanel";
import SkillIcon from "@/components/SkillIcon";
import TiltCard from "@/components/ui/TiltCard";

const CATEGORIES = [
  "All",
  "Flagship",
  "Systems",
  "Full-Stack",
  "Mobile",
  "AI & Heuristics",
  "Foundations",
] as const;

export default function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Handle URL hash scrolling
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      const el = document.getElementById(hash);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return ALL_JOURNEY_PROJECTS;
    if (selectedCategory === "Flagship") {
      return ALL_JOURNEY_PROJECTS.filter((p) => p.category === "Flagship");
    }
    if (selectedCategory === "Systems") {
      return ALL_JOURNEY_PROJECTS.filter(
        (p) =>
          p.category === "AI & Systems" ||
          p.stack.includes("assembly") ||
          p.stack.includes("cplusplus") ||
          p.id === "fastgo" ||
          p.id === "ddos-firewall" ||
          p.id === "pharmacy-management"
      );
    }
    if (selectedCategory === "Full-Stack") {
      return ALL_JOURNEY_PROJECTS.filter(
        (p) =>
          p.category === "Security & Full-Stack" ||
          p.id === "messpro" ||
          p.stack.includes("node") ||
          p.stack.includes("react") ||
          p.stack.includes("express")
      );
    }
    if (selectedCategory === "Mobile") {
      return ALL_JOURNEY_PROJECTS.filter((p) => p.stack.includes("flutter"));
    }
    if (selectedCategory === "AI & Heuristics") {
      return ALL_JOURNEY_PROJECTS.filter(
        (p) => p.category === "AI & Systems" || p.id.includes("ai-")
      );
    }
    if (selectedCategory === "Foundations") {
      return ALL_JOURNEY_PROJECTS.filter((p) => p.category === "Foundations & DSA");
    }
    return ALL_JOURNEY_PROJECTS;
  }, [selectedCategory]);

  return (
    <SkillsProvider>
      <section className="projects-main-section" id="projects" aria-labelledby="projects-heading">
        <div className="section-container">
          {/* Header */}
          <div className="section-header">
            <div
              className="projects-back-bar"
              style={{
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <span
                className="font-mono text-xs"
                style={{
                  color: "var(--signal)",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Production Systems &amp; Low-Level Engines
              </span>
              <Link href="/journey" className="projects-back-btn font-mono">
                <span>View Full 30-Month Journey</span> <span aria-hidden="true">→</span>
              </Link>
            </div>
            <h1 id="projects-heading" className="section-title">
              Complete Engineering Portfolio
            </h1>
            <p className="section-support">
              Every system, production architecture, AI algorithm, security engine, and low-level project engineered from May 2024 to present.
            </p>
          </div>

          {/* Section 1: Flagship Deep Dives */}
          <div className="flagship-showcase-heading">
            <span className="eyebrow-tag font-mono">FLAGSHIP ARCHITECTURES</span>
            <h2 className="flagship-section-subtitle">Deep-Dive Systems &amp; Live Deployments</h2>
          </div>

          <div className="project-panels-list">
            {PROJECTS.map((project) => (
              <ProjectPanel key={project.id} project={project} />
            ))}
          </div>

          {/* Section 2: Complete Project Catalog (All Projects) */}
          <div className="all-projects-catalog-section" style={{ marginTop: "100px" }}>
            <div className="catalog-header-bar">
              <div>
                <span className="eyebrow-tag font-mono">ALL SHIPPED WORK</span>
                <h2 className="catalog-title">
                  {filteredProjects.length} {selectedCategory === "All" ? "Projects Cataloged" : `${selectedCategory} Systems`}
                </h2>
                <p className="catalog-desc">
                  Filtering across enterprise systems, security firewalls, AI heuristics, mobile clients, and low-level engines.
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="catalog-filters-group font-mono">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`catalog-filter-btn${selectedCategory === cat ? " is-active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of Projects */}
            <div className="all-projects-grid">
              {filteredProjects.map((p) => (
                <TiltCard
                  key={p.id}
                  maxTilt={3.5}
                  data-cursor-text="VIEW"
                  style={{ borderRadius: "18px" }}
                >
                  <article id={`project-${p.id}`} className="catalog-project-card">
                    <div className="catalog-card-header">
                      <div className="card-cat-badge font-mono">{p.category}</div>
                      <div className="card-period font-mono">{p.period}</div>
                    </div>

                    <h3 className="catalog-card-title">{p.name}</h3>
                    {p.role && <div className="catalog-card-role font-mono">{p.role}</div>}

                    <p className="catalog-card-summary">{p.summary}</p>

                    {/* Highlights list */}
                    {p.highlights.length > 0 && (
                      <ul className="catalog-card-highlights">
                        {p.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}

                    {/* Tech stack icons */}
                    <div className="catalog-card-footer">
                      <div className="catalog-tech-stack">
                        {p.stack.map((tech) => (
                          <span key={tech} className="catalog-stack-icon" title={tech}>
                            <SkillIcon name={tech} />
                          </span>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div className="catalog-actions-row font-mono">
                        {p.private && (
                          <span className="catalog-private-chip">Private repo</span>
                        )}
                        {p.github && (
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="catalog-btn github"
                            title="View repository on GitHub"
                          >
                            <span className="btn-icon-wrapper">
                              <SkillIcon name="github" />
                            </span>
                            <span>GitHub ↗</span>
                          </a>
                        )}
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="catalog-btn live"
                            title="Visit live deployment"
                          >
                            <span>Live Site ↗</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SkillsProvider>
  );
}
