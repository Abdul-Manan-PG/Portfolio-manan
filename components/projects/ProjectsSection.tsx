"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";
import { SkillsProvider } from "@/components/skills/SkillsContext";
import ProjectPanel from "@/components/skills/ProjectPanel";

export default function ProjectsSection() {
  // If URL has a hash like #project-fastgo, ensure it scrolls into view smoothly after load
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

  return (
    <SkillsProvider>
      <section className="projects-main-section" id="projects" aria-labelledby="projects-heading">
        <div className="section-container">
          <div className="section-header">
            <div className="projects-back-bar" style={{ marginBottom: "20px" }}>
              <Link
                href="/#skills"
                className="projects-back-btn font-mono"
              >
                <span aria-hidden="true">←</span> Back to Skills
              </Link>
            </div>
            <h1 id="projects-heading" className="section-title">
              Featured Systems &amp; Projects
            </h1>
            <p className="section-support">
              Architectures spanning C++ logistics simulation, production hostel SaaS, and WebSocket communication.
            </p>
          </div>

          {/* Project Panels Container */}
          <div className="project-panels-list">
            {PROJECTS.map((project) => (
              <ProjectPanel key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>
    </SkillsProvider>
  );
}

