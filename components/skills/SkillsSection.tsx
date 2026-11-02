"use client";

import React from "react";
import { SkillsProvider } from "./SkillsContext";
import SkillIndex from "./SkillIndex";

export default function SkillsSection() {
  return (
    <SkillsProvider>
      {/* Skills Section */}
      <section className="skills-main-section" id="skills" aria-labelledby="skills-heading">
        <div className="section-container">
          <div className="section-header">
            <h2 id="skills-heading" className="section-title">
              Skills, and what I built with them
            </h2>
            <p className="section-support">
              Every technology below, paired with production systems and low-level algorithmic engines.
            </p>
          </div>

          <SkillIndex />
        </div>
      </section>
    </SkillsProvider>
  );
}

