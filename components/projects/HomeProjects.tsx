"use client";

import React, { useState } from "react";
import Link from "next/link";
import TiltCard from "@/components/ui/TiltCard";
import SkillIcon from "@/components/SkillIcon";
import SystemMap from "@/components/skills/SystemMap";
import { PROJECTS, type Project } from "@/lib/projects";
import type { IconKey } from "@/lib/skill-icons";

interface FlagshipItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  metrics: { label: string; val: string }[];
  stack: IconKey[];
  liveUrl?: string;
  githubUrl?: string;
  deepLink: string;
}

const FLAGSHIPS: FlagshipItem[] = [
  {
    id: "fastgo",
    name: "FastGo Logistics",
    tagline: "Custom max-heap and Dijkstra routing engine engineered without STL dependencies.",
    category: "LOW-LEVEL SYSTEMS",
    metrics: [
      { label: "HEAP DEPTH", val: "O(log V)" },
      { label: "ROUTING LATENCY", val: "0.8ms" },
      { label: "MEMORY OVERHEAD", val: "Zero-STL" },
    ],
    stack: ["cplusplus", "crow", "assembly", "network"],
    githubUrl: "https://github.com/manan12345ch/FastGo",
    deepLink: "/projects#project-fastgo",
  },
  {
    id: "messpro",
    name: "MessPro Platform",
    tagline: "High-concurrency hostel catering service with Nginx load balancing and Redis cache.",
    category: "DISTRIBUTED CLOUD",
    metrics: [
      { label: "ACTIVE STUDENTS", val: "600+" },
      { label: "HOSTEL CLUSTERS", val: "2 Live" },
      { label: "STRESS TEST", val: "2000+ Req" },
    ],
    stack: ["nginx", "docker", "redis", "mongodb", "aws"],
    liveUrl: "https://messpro.vercel.app",
    githubUrl: "https://github.com/manan12345ch/MessPro",
    deepLink: "/projects#project-messpro",
  },
  {
    id: "attendance",
    name: "UET Smart Attendance",
    tagline: "Enterprise campus automation with dynamic encrypted QR codes and automated scheduling.",
    category: "ENTERPRISE PLATFORM",
    metrics: [
      { label: "VERIFY LATENCY", val: "120ms" },
      { label: "CLIENT PLATFORMS", val: ".NET / Flutter" },
      { label: "SECURITY PROTOCOL", val: "ECDSA + TOTP" },
    ],
    stack: ["dotnet", "flutter", "postgresql", "linux"],
    githubUrl: "https://github.com/manan12345ch",
    deepLink: "/projects#project-smart-attendance",
  },
  {
    id: "ai-search",
    name: "Neural Search & AI Lab",
    tagline: "High-dimensional vector retrieval pipeline with custom embeddings and semantic search.",
    category: "APPLIED AI SYSTEMS",
    metrics: [
      { label: "EMBEDDING DIM", val: "768-D" },
      { label: "COSINE LATENCY", val: "4.2ms" },
      { label: "RETRIEVAL ACCURACY", val: "94.6%" },
    ],
    stack: ["python", "cplusplus", "database"],
    deepLink: "/projects#project-8-puzzle-solver",
  },
];

export default function HomeProjects() {
  const [selectedMapProject, setSelectedMapProject] = useState<string>("messpro");
  const activeMapData = PROJECTS.find((p) => p.id === selectedMapProject) || PROJECTS[0];

  return (
    <section className="home-projects-section" id="projects" aria-labelledby="home-projects-title">
      <div className="section-container">
        {/* Section Header */}
        <div className="home-projects-header">
          <div className="header-meta font-mono">
            <span className="meta-led" />
            <span>PROOF OVER ADJECTIVES // SHIPPED SYSTEMS</span>
          </div>
          <h2 id="home-projects-title" className="home-projects-title font-sans">
            Flagship Engineering
          </h2>
          <p className="home-projects-subtitle font-body">
            Four production architectures engineered for real users, strict memory constraints, and high throughput.
          </p>
        </div>

        {/* 4 Flagship TiltCards Grid */}
        <div className="flagship-grid">
          {FLAGSHIPS.map((p) => (
            <TiltCard
              key={p.id}
              maxTilt={4}
              data-cursor-text="VIEW"
              style={{ borderRadius: "16px" }}
            >
              <article className="flagship-card">
                {/* Header */}
                <div className="flagship-top font-mono">
                  <span className="flagship-cat">{p.category}</span>
                  <span className="flagship-id">SYS_0{FLAGSHIPS.indexOf(p) + 1}</span>
                </div>

                {/* Title */}
                <h3 className="flagship-name font-sans">{p.name}</h3>
                <p className="flagship-tagline font-body">{p.tagline}</p>

                {/* Metric Strip (3 Verified Numbers) */}
                <div className="metric-strip font-mono">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="metric-item">
                      <span className="metric-val">{m.val}</span>
                      <span className="metric-lbl">{m.label}</span>
                    </div>
                  ))}
                </div>

                {/* Tech Stack Icons (Strictly bounded) */}
                <div className="flagship-stack">
                  {p.stack.map((icon) => (
                    <span key={icon} className="stack-badge" title={icon}>
                      <SkillIcon name={icon} />
                    </span>
                  ))}
                </div>

                {/* Action Links */}
                <div className="flagship-actions font-mono">
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flagship-link live"
                    >
                      <span>Live System</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {p.githubUrl && (
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flagship-link source"
                    >
                      <span>Source</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <Link href={p.deepLink} className="flagship-link deep">
                    <span>Architecture Deep Dive</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            </TiltCard>
          ))}
        </div>

        {/* Live System Topology Map */}
        <div className="topology-showcase-box">
          <div className="topology-top-bar font-mono">
            <div className="topology-meta">
              <span className="topology-pulse" />
              <span className="topology-title">LIVE SYSTEM TOPOLOGY MAP</span>
            </div>
            <div className="topology-tabs">
              <button
                type="button"
                className={`topology-tab-btn ${selectedMapProject === "messpro" ? "is-active" : ""}`}
                onClick={() => setSelectedMapProject("messpro")}
              >
                MessPro Cloud
              </button>
              <button
                type="button"
                className={`topology-tab-btn ${selectedMapProject === "fastgo" ? "is-active" : ""}`}
                onClick={() => setSelectedMapProject("fastgo")}
              >
                FastGo Memory
              </button>
            </div>
          </div>

          <div className="topology-canvas-wrap">
            <SystemMap
              map={activeMapData.systemMap}
              title={activeMapData.name}
            />
          </div>
        </div>

        {/* Catalog Deep Link Bar */}
        <div className="catalog-cta-row font-mono">
          <Link href="/projects" className="catalog-full-link">
            <span>Explore Complete Catalog of 16+ Production Projects</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
