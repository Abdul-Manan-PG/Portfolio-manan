"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  CHAPTERS,
  THREADS,
  formatChapterDateRange,
} from "@/lib/story";
import { SKILLS } from "@/lib/skills";
import SkillIcon from "@/components/SkillIcon";

// Path starting at attachment point (Right edge midpoint) and looping counter-clockwise
function getLeftCardPath(w: number, h: number, r: number): string {
  const midY = h / 2;
  const radius = Math.min(r, w / 2, h / 2);
  return `
    M ${w} ${midY}
    L ${w} ${radius}
    A ${radius} ${radius} 0 0 0 ${w - radius} 0
    L ${radius} 0
    A ${radius} ${radius} 0 0 0 0 ${radius}
    L 0 ${h - radius}
    A ${radius} ${radius} 0 0 0 ${radius} ${h}
    L ${w - radius} ${h}
    A ${radius} ${radius} 0 0 0 ${w} ${h - radius}
    L ${w} ${midY}
  `.replace(/\s+/g, " ").trim();
}

// Path starting at attachment point (Left edge midpoint) and looping clockwise
function getRightCardPath(w: number, h: number, r: number): string {
  const midY = h / 2;
  const radius = Math.min(r, w / 2, h / 2);
  return `
    M 0 ${midY}
    L 0 ${radius}
    A ${radius} ${radius} 0 0 1 ${radius} 0
    L ${w - radius} 0
    A ${radius} ${radius} 0 0 1 ${w} ${radius}
    L ${w} ${h - radius}
    A ${radius} ${radius} 0 0 1 ${w - radius} ${h}
    L ${radius} ${h}
    A ${radius} ${radius} 0 0 1 0 ${h - radius}
    L 0 ${midY}
  `.replace(/\s+/g, " ").trim();
}

// Responsive SVG border trace starting at the branch arm attachment point and ending there
function CardBorderTrace({ isLeft, progress }: { isLeft: boolean; progress: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 480, h: 360 });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const updateDims = () => {
      const rect = svg.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDims({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };

    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  const { w, h } = dims;
  const r = 14;
  const pathD = isLeft ? getLeftCardPath(w, h, r) : getRightCardPath(w, h, r);

  return (
    <svg
      ref={svgRef}
      className="card-border-trace-svg"
      aria-hidden="true"
    >
      <path
        d={pathD}
        className="card-border-trace-path"
        fill="none"
        stroke="var(--signal)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="100"
        style={{
          strokeDasharray: "100",
          strokeDashoffset: Math.max(0, 100 - progress),
          opacity: progress > 0 ? 1 : 0,
          filter: "drop-shadow(0 0 7px var(--signal))",
        }}
      />
    </svg>
  );
}

export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [trunkHeightPx, setTrunkHeightPx] = useState(0);
  const [borderProgresses, setBorderProgresses] = useState<number[]>([]);

  // Zero chapter is the origin milestone; remaining chapters form the connected timeline
  const zeroChapter = CHAPTERS[0];
  const timelineChapters = CHAPTERS.slice(1);

  // Track scroll position through the journey:
  // Each card remains sticky centered in view while its progression completes
  useEffect(() => {
    let rafId: number | null = null;
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const windowH = window.innerHeight;
        const stickyTop = Math.max(96, windowH * 0.5 - 190);
        const traceDistance = 240; // Snappy trace duration in px of scroll

        const stages = Array.from(section.querySelectorAll<HTMLElement>(".milestone-scroll-stage"));
        if (!canvasRef.current || stages.length === 0) return;

        const cRect = canvasRef.current.getBoundingClientRect();
        const canvasH = cRect.height;

        // Measure each node's center Y relative to canvas top
        const nodePositions = stages.map((stage) => {
          const nodeEl = stage.querySelector<HTMLElement>(".tree-trunk-node");
          if (nodeEl) {
            const nRect = nodeEl.getBoundingClientRect();
            return (nRect.top + nRect.height / 2) - cRect.top;
          }
          return stage.offsetTop + 160;
        });

        // 1. Calculate each stage's border progress:
        // A stage's border ONLY traces when it is sticky centered and previous stages completed
        const progressArr: number[] = [];
        stages.forEach((stage, i) => {
          if (i > 0 && progressArr[i - 1] < 100) {
            progressArr.push(0);
            return;
          }

          const sRect = stage.getBoundingClientRect();
          const scrolled = stickyTop - sRect.top;
          if (scrolled <= 0) {
            progressArr.push(0);
          } else {
            const p = Math.min(scrolled / traceDistance, 1) * 100;
            progressArr.push(p);
          }
        });

        setBorderProgresses(progressArr);

        // 2. Calculate continuous active trunk height (in pixels from canvas top):
        // Find the active milestone (first stage with progress < 100):
        const activeIdx = progressArr.findIndex((p) => p < 100);

        let trunkPx = 0;
        if (activeIdx === -1) {
          // All stages completed! Trunk flows down to continuous roots
          trunkPx = canvasH - 60;
        } else {
          const targetNodeY = nodePositions[activeIdx];
          const prevNodeY = activeIdx === 0 ? 0 : nodePositions[activeIdx - 1];
          const sRect = stages[activeIdx].getBoundingClientRect();

          if (sRect.top <= stickyTop) {
            // Stage is sticky centered and currently tracing or holding!
            // Trunk line is anchored EXACTLY at this stage's node with zero gap.
            trunkPx = targetNodeY;
          } else {
            // Stage is approaching the center from below!
            // Line travels smoothly from previous node to target node.
            const approach = Math.min(Math.max((windowH - sRect.top) / (windowH - stickyTop), 0), 1);
            trunkPx = prevNodeY + approach * (targetNodeY - prevNodeY);
          }
        }

        setTrunkHeightPx(trunkPx);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="story-tree-section"
      aria-label="My Journey from May 2024 to present"
    >
      {/* Invisible anchor for backward compatibility */}
      <span id="story" style={{ position: "absolute", top: 0 }} aria-hidden="true" />

      <div className="section-container">
        {/* Section Header: Pure personal Journey narrative */}
        <div className="story-tree-header">
          <div className="story-eyebrow-row font-mono">
            <span className="story-pulse-dot" aria-hidden="true" />
            <span>MY JOURNEY • MAY 2024 → PRESENT</span>
          </div>

          <h2 className="section-title story-main-title">
            From Zero to System Architecture
          </h2>
          <p className="section-support story-subtitle">
            The chronological journey of a pre-engineering student who started with zero coding knowledge, stepping through pointers, algorithms, networks, and production scale over 30 months.
          </p>

          {/* Zero Starting Point - Flush against bottom, directly connected to trunk line */}
          <div className="zero-origin-wrapper" id="milestone-zero">
            <article className="tree-station-card card-zero-origin">
              <div className="station-card-top">
                <span className="station-time-pill font-mono">MAY 2024</span>
                <span className="station-commit-tag font-mono">
                  <span className="commit-prefix">commit: </span>
                  <span>"{zeroChapter.commit}"</span>
                </span>
              </div>

              <h3 className="station-title">
                {zeroChapter.title}
                <span className="terminal-caret" aria-hidden="true">_</span>
              </h3>

              <div className="station-narrative-box">
                <div className="narrative-label font-mono">THE JOURNEY AT THIS STEP</div>
                <p className="narrative-body">{zeroChapter.line}</p>
              </div>

              {/* Physical Genesis Socket anchoring trunk line flush with card bottom */}
              <div className="zero-bottom-port" aria-hidden="true">
                <span className="zero-port-core" />
              </div>
            </article>
          </div>
        </div>

        {/* Floating Connected Timeline Canvas - Starts flush with the bottom border of Zero */}
        <div className="story-tree-canvas" ref={canvasRef}>
          {/* Central Trunk Spine */}
          <div className="tree-trunk-line" aria-hidden="true">
            <div
              className="tree-trunk-progress"
              style={{ height: `${Math.round(trunkHeightPx)}px` }}
            />
          </div>

          {/* Milestone Station Stages: Card sticks centered in view while progression loops */}
          <div className="tree-stations-flow">
            {timelineChapters.map((ch, idx) => {
              const chapterIndex = idx + 1;
              const isLeft = idx % 2 === 0;
              const alignmentClass = isLeft ? "branch-left" : "branch-right";
              const unlockedSkills = SKILLS.filter((s) => ch.unlocks.includes(s.name));
              const dateRange = formatChapterDateRange(ch);
              const borderP = borderProgresses[idx] || 0;
              const isPast = borderP >= 100;

              return (
                <div
                  key={ch.id}
                  id={`milestone-${ch.id}`}
                  className="milestone-scroll-stage"
                  data-index={chapterIndex}
                >
                  <div
                    className={`tree-station-row ${alignmentClass}${
                      borderP > 0 ? " is-active" : ""
                    }${isPast ? " is-past" : ""}`}
                  >
                    {/* Central Node on Spine with Active Pulse */}
                    <div className="tree-trunk-node" aria-hidden="true">
                      <span className="trunk-outer-ring">
                        <span className="trunk-inner-core" />
                      </span>
                      {borderP > 0 && <span className="trunk-halo-pulse" />}
                    </div>

                    {/* Connecting Arm between Spine and Card */}
                    <div
                      className="tree-branch-arm"
                      aria-hidden="true"
                      style={{
                        background: borderP > 0 ? "var(--signal)" : undefined,
                        boxShadow: borderP > 0 ? "0 0 8px var(--signal)" : undefined,
                      }}
                    />

                    {/* Station Card with Perimeter Border Trace starting at branch arm */}
                    <article className="tree-station-card">
                      {/* Responsive perimeter trace from attachment point */}
                      <CardBorderTrace isLeft={isLeft} progress={borderP} />

                      {/* Header: Timing Badge & Git Commit */}
                      <div className="station-card-top">
                        <span className="station-time-pill font-mono">{dateRange}</span>
                        <span className="station-commit-tag font-mono">
                          <span className="commit-prefix">commit: </span>
                          <span>"{ch.commit}"</span>
                        </span>
                      </div>

                      {/* Milestone Title */}
                      <h3 className="station-title">{ch.title}</h3>

                      {/* Narrative Journey */}
                      <div className="station-narrative-box">
                        <div className="narrative-label font-mono">THE JOURNEY AT THIS STEP</div>
                        <p className="narrative-body">{ch.line}</p>
                      </div>

                      {/* Core Concepts Mastered */}
                      {ch.learned.length > 0 && (
                        <div className="station-concepts-group">
                          <div className="group-label font-mono">CONCEPTS MASTERED</div>
                          <div className="concepts-pills-row">
                            {ch.learned.map((l, lIdx) => (
                              <span key={lIdx} className="concept-pill">
                                {l.icon && (
                                  <span className="concept-icon">
                                    <SkillIcon name={l.icon} />
                                  </span>
                                )}
                                <span>{l.label}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Skills Started / Unlocked */}
                      {unlockedSkills.length > 0 && (
                        <div className="station-skills-group">
                          <div className="group-label font-mono">
                            SKILLS UNLOCKED IN THIS ERA (+{unlockedSkills.length})
                          </div>
                          <div className="skills-badge-grid">
                            {unlockedSkills.map((s) => (
                              <div
                                key={s.name}
                                className="unlocked-tech-badge"
                                style={{ ["--c" as string]: s.color }}
                              >
                                <span className="tech-badge-icon">
                                  <SkillIcon name={s.icon} />
                                </span>
                                <span className="tech-badge-name">{s.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Shipped Systems Footer Note & Link to Projects Page */}
                      {ch.built.length > 0 && (
                        <div className="station-projects-anchor font-mono">
                          <span className="projects-count-text">
                            Built {ch.built.length} system{ch.built.length > 1 ? "s" : ""} in this era:{" "}
                            <strong className="built-names-inline">
                              {ch.built.map((b) => b.name).join(", ")}
                            </strong>
                          </span>
                          <Link
                            href={ch.built[0]?.slug ? `/projects#project-${ch.built[0].slug}` : "/projects"}
                            className="station-see-projects-link"
                            data-cursor="hover"
                          >
                            View in Projects ↗
                          </Link>
                        </div>
                      )}
                    </article>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Continuous Roots Station */}
          <div className="tree-roots-card">
            <div className="roots-trunk-node" aria-hidden="true">
              <span className="trunk-inner-core" />
            </div>

            <div className="roots-card-inner">
              <div className="roots-top-row font-mono">
                <span className="roots-tag">CONTINUOUS ROOTS</span>
                <span className="roots-badge">HEAD → main</span>
              </div>

              <h3 className="roots-title">Ever-Present Tools &amp; Foundations</h3>
              <p className="roots-desc">
                Core developer tooling, DevOps platforms, and security methodologies leveraged across the entire 30-month journey.
              </p>

              <div className="roots-grid">
                {THREADS.map((thread, idx) => (
                  <div key={idx} className="root-thread-item font-mono">
                    <span className="thread-title">{thread.skills.join(" & ")}:</span>
                    <span className="thread-detail">{thread.note}</span>
                  </div>
                ))}
                <div className="root-thread-item font-mono">
                  <span className="thread-title">Linux:</span>
                  <span className="thread-detail">
                    Testing and attack simulations for cybersecurity projects.
                  </span>
                </div>
              </div>

              <div className="roots-cta-row">
                <Link href="/projects" className="roots-cta-btn font-mono" data-cursor="hover">
                  <span>Explore Complete Project Directory (17 Systems)</span>
                  <span className="cta-arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
