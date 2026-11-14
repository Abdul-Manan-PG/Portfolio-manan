"use client";

import React, { useState } from "react";
import SkillIcon from "@/components/SkillIcon";
import type { IconKey } from "@/lib/skill-icons";

interface SkillItem {
  name: string;
  icon: IconKey;
  ring: "Foundations" | "Algorithms" | "Distributed Scale";
  proof: string;
}

const SKILL_ITEMS: SkillItem[] = [
  // Ring 1: Foundations
  { name: "C++", icon: "cplusplus", ring: "Foundations", proof: "Custom heap & manual memory allocator, no STL" },
  { name: "Python", icon: "python", ring: "Foundations", proof: "Applied AI pipelines & vector similarity search" },
  { name: "SQL Server", icon: "database", ring: "Foundations", proof: "Relational schemas, ACID transactions & stored procedures" },
  { name: "JavaScript", icon: "javascript", ring: "Foundations", proof: "Interactive DOM engines & Canvas graphics" },
  { name: "TypeScript", icon: "typescript", ring: "Foundations", proof: "Strict type models & high-throughput frontends" },
  { name: "Linux", icon: "linux", ring: "Foundations", proof: "Systemd services, shell pipelines & process memory" },

  // Ring 2: Algorithms
  { name: "Algorithms", icon: "leetcode", ring: "Algorithms", proof: "Dijkstra, max-heaps, A* state-space graph engines" },
  { name: "Assembly", icon: "assembly", ring: "Algorithms", proof: "16-bit x86 interrupt rendering & register optimization" },
  { name: "Crow C++", icon: "crow", ring: "Algorithms", proof: "Microsecond HTTP REST routing engine in modern C++" },
  { name: "Networks", icon: "network", ring: "Algorithms", proof: "TCP/IP socket communication & packet serialization" },
  { name: "PostgreSQL", icon: "postgresql", ring: "Algorithms", proof: "Indexed queries, complex joins & relational constraints" },

  // Ring 3: Distributed Scale
  { name: "Docker", icon: "docker", ring: "Distributed Scale", proof: "Multi-container microservices & production deployment" },
  { name: "Redis", icon: "redis", ring: "Distributed Scale", proof: "Sub-millisecond token cache & session storage" },
  { name: "Nginx", icon: "nginx", ring: "Distributed Scale", proof: "Reverse proxy load balancer handling 2000+ req/s" },
  { name: "AWS EC2", icon: "aws", ring: "Distributed Scale", proof: "Cloud VPC hosting, security groups & live service monitoring" },
  { name: "MongoDB", icon: "mongodb", ring: "Distributed Scale", proof: "Dynamic JSON document store for multi-hostel catering" },
  { name: ".NET C#", icon: "dotnet", ring: "Distributed Scale", proof: "Enterprise campus automation & backend APIs" },
  { name: "Flutter", icon: "flutter", ring: "Distributed Scale", proof: "Cross-platform mobile applications for Android & iOS" },
];

export default function SkillMarquee() {
  const [activeProof, setActiveProof] = useState<string | null>(null);
  const [activeName, setActiveName] = useState<string | null>(null);

  return (
    <section className="skills-marquee-section" id="skills" aria-labelledby="skills-marquee-title">
      <div className="section-container">
        {/* Header */}
        <div className="skills-marquee-header">
          <div className="skills-meta font-mono">
            <span className="skills-led" />
            <span>TECHNICAL ARSENAL // SHIPPED COMPETENCIES</span>
          </div>
          <h2 id="skills-marquee-title" className="skills-marquee-title font-sans">
            Skills &amp; Verified Proof
          </h2>
          <p className="skills-marquee-subtitle font-body">
            Hover any technology to inspect the verifiable production proof behind it.
          </p>
        </div>

        {/* Live Proof Callout Box */}
        <div className="proof-callout-box font-mono" aria-live="polite">
          <div className="proof-label">
            <span className="proof-indicator" />
            <span>VERIFIED ARTIFACT PROOF:</span>
          </div>
          <div className="proof-text">
            {activeProof ? (
              <span>
                <strong style={{ color: "var(--signal)" }}>{activeName}</strong>: {activeProof}
              </span>
            ) : (
              <span style={{ color: "var(--muted)" }}>
                Hover any skill token to load its engineering verification...
              </span>
            )}
          </div>
        </div>

        {/* Double-looping Marquee Track */}
        <div className="marquee-outer-wrap" role="region" aria-label="Skills Marquee">
          <div className="marquee-track">
            {/* First sequence */}
            {SKILL_ITEMS.map((s, i) => (
              <div
                key={`a-${s.name}-${i}`}
                className="marquee-item font-mono"
                onMouseEnter={() => {
                  setActiveProof(s.proof);
                  setActiveName(s.name);
                }}
                onMouseLeave={() => {
                  setActiveProof(null);
                  setActiveName(null);
                }}
              >
                <span className="marquee-icon">
                  <SkillIcon name={s.icon} />
                </span>
                <span className="marquee-name">{s.name}</span>
                <span className="marquee-ring-badge">{s.ring[0]}</span>
              </div>
            ))}

            {/* Second sequence for infinite seamless loop */}
            {SKILL_ITEMS.map((s, i) => (
              <div
                key={`b-${s.name}-${i}`}
                className="marquee-item font-mono"
                onMouseEnter={() => {
                  setActiveProof(s.proof);
                  setActiveName(s.name);
                }}
                onMouseLeave={() => {
                  setActiveProof(null);
                  setActiveName(null);
                }}
              >
                <span className="marquee-icon">
                  <SkillIcon name={s.icon} />
                </span>
                <span className="marquee-name">{s.name}</span>
                <span className="marquee-ring-badge">{s.ring[0]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ring Legend */}
        <div className="skills-legend font-mono">
          <span className="legend-item">
            <span className="legend-tag">F</span> Foundations &amp; Low-Level
          </span>
          <span className="legend-item">
            <span className="legend-tag">A</span> Algorithmic Systems
          </span>
          <span className="legend-item">
            <span className="legend-tag">D</span> Distributed Cloud &amp; Scale
          </span>
        </div>
      </div>
    </section>
  );
}
