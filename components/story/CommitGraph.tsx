"use client";

import React, { useMemo } from "react";
import { CHAPTERS, Chapter, getCommitHash } from "@/lib/story";
import { SKILLS } from "@/lib/skills";
import SkillIcon from "@/components/SkillIcon";

interface CommitGraphProps {
  activeIndex: number;
  progress: number;
  onSelectChapter: (index: number) => void;
  flashingChapterId: string | null;
}

export default function CommitGraph({
  activeIndex,
  progress,
  onSelectChapter,
  flashingChapterId,
}: CommitGraphProps) {
  // Constants for SVG layout
  const NODE_SPACING = 140; // vertical distance between commits
  const START_Y = 80;
  const RAIL_X = 140; // main rail x-coordinate
  const BRANCH_OFFSET_X = 80; // distance to branch rail
  const totalChapters = CHAPTERS.length;
  const totalHeight = START_Y + (totalChapters - 1) * NODE_SPACING + 120;

  // Compute positions of each commit node
  const nodes = useMemo(() => {
    return CHAPTERS.map((ch, idx) => {
      const cy = START_Y + idx * NODE_SPACING;
      const hash = getCommitHash(ch.id);
      const unlockedSkills = SKILLS.filter((s) => ch.unlocks.includes(s.name));
      return {
        ...ch,
        index: idx,
        cx: RAIL_X,
        cy,
        hash,
        unlockedSkills,
      };
    });
  }, []);

  // Compute camera translateY to keep active commit at ~42% of stage height
  // Camera moves smoothly based on progress
  const targetY = START_Y + activeIndex * NODE_SPACING;
  const cameraY = useMemo(() => {
    // Stage viewport height is roughly 650-700px on desktop
    // We want the active node to align nicely with chapter detail
    return Math.max(0, targetY - 260);
  }, [targetY]);

  // Tracing beam spark Y
  const sparkY = useMemo(() => {
    const minY = START_Y;
    const maxY = START_Y + (totalChapters - 1) * NODE_SPACING;
    return minY + progress * (maxY - minY);
  }, [progress, totalChapters]);

  return (
    <div className="commit-graph-viewport" aria-hidden="true">
      <div
        className="commit-graph-stage"
        style={{
          transform: `translateY(-${cameraY}px)`,
          transition: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <svg
          className="commit-graph-svg"
          width="100%"
          height={totalHeight}
          viewBox={`0 0 460 ${totalHeight}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="railGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity="0.2" />
            </linearGradient>
            <filter id="sparkBlur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Past / Complete Rail */}
          <line
            x1={RAIL_X}
            y1={START_Y}
            x2={RAIL_X}
            y2={Math.min(sparkY, START_Y + (totalChapters - 1) * NODE_SPACING)}
            stroke="var(--signal)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Future Dotted Rail */}
          <line
            x1={RAIL_X}
            y1={Math.min(sparkY, START_Y + (totalChapters - 1) * NODE_SPACING)}
            x2={RAIL_X}
            y2={START_Y + (totalChapters - 1) * NODE_SPACING + 40}
            stroke="var(--line)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            strokeOpacity="0.4"
          />

          {/* Tracing Beam Glow along the rail */}
          <line
            x1={RAIL_X}
            y1={Math.max(START_Y, sparkY - 90)}
            x2={RAIL_X}
            y2={sparkY}
            stroke="url(#railGlow)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Spark head */}
          <circle
            cx={RAIL_X}
            cy={sparkY}
            r="5"
            fill="var(--signal)"
            filter="url(#sparkBlur)"
            className="spark-head"
          />

          {/* Project Branches & Commit Nodes */}
          {nodes.map((n) => {
            const isPast = n.index < activeIndex;
            const isActive = n.index === activeIndex;
            const isFuture = n.index > activeIndex;
            const isFlashing = flashingChapterId === n.id;

            return (
              <g
                key={n.id}
                className={`commit-group commit-${n.id}${isActive ? " is-active" : ""}${
                  isPast ? " is-past" : ""
                }${isFuture ? " is-future" : ""}${isFlashing ? " is-flashing" : ""}`}
                onClick={() => onSelectChapter(n.index)}
                style={{ cursor: "pointer" }}
                data-cursor="hover"
              >
                {/* Branch out for built projects */}
                {n.built.map((b, bIdx) => {
                  const branchY = n.cy + 25 + bIdx * 28;
                  const branchX = RAIL_X + BRANCH_OFFSET_X;
                  const isLastChapter = n.id === "now";

                  return (
                    <g key={b.name} className="project-branch-g">
                      {/* Curved branch path splitting from rail */}
                      <path
                        d={`M ${RAIL_X} ${n.cy} C ${RAIL_X + 25} ${n.cy}, ${branchX - 20} ${branchY}, ${branchX} ${branchY} L ${branchX + 100} ${branchY}${
                          isLastChapter
                            ? ""
                            : ` C ${branchX + 130} ${branchY}, ${RAIL_X + 40} ${n.cy + NODE_SPACING - 15}, ${RAIL_X} ${n.cy + NODE_SPACING - 5}`
                        }`}
                        fill="none"
                        stroke={isActive ? "var(--signal)" : isPast ? "var(--line)" : "var(--line)"}
                        strokeWidth={isActive ? "2" : "1.2"}
                        strokeDasharray={isFuture ? "3 3" : undefined}
                        strokeOpacity={isFuture ? 0.25 : isActive ? 0.9 : 0.6}
                      />
                      {/* Project Branch Node / Label */}
                      <circle
                        cx={branchX}
                        cy={branchY}
                        r="3.5"
                        fill={isActive ? "var(--signal)" : "var(--tile)"}
                        stroke={isActive ? "var(--signal)" : "var(--line)"}
                        strokeWidth="1.5"
                      />
                      <text
                        x={branchX + 10}
                        y={branchY + 4}
                        fill={isActive ? "var(--ink)" : "var(--mute)"}
                        fontSize="11"
                        fontFamily="var(--font-geist-mono), monospace"
                        fontWeight={isActive ? "600" : "400"}
                        opacity={isFuture ? 0.3 : 1}
                      >
                        {b.name.length > 22 ? `${b.name.substring(0, 20)}...` : b.name}
                      </text>
                    </g>
                  );
                })}

                {/* Commit hash decorative text to the left */}
                <text
                  x={RAIL_X - 18}
                  y={n.cy + 4}
                  textAnchor="end"
                  fill={isActive ? "var(--signal)" : "var(--mute)"}
                  fontSize="11"
                  fontFamily="var(--font-geist-mono), monospace"
                  fontWeight={isActive ? "600" : "400"}
                  opacity={isFuture ? 0.3 : 0.85}
                >
                  {n.hash}
                </text>

                {/* Main Commit Node Outer Ring */}
                <circle
                  cx={n.cx}
                  cy={n.cy}
                  r={isActive ? 9 : 7}
                  fill={isActive ? "var(--signal)" : "var(--bg)"}
                  stroke={isActive ? "var(--signal)" : isPast ? "var(--ink)" : "var(--line)"}
                  strokeWidth={isActive ? "3" : "2"}
                  opacity={isFuture ? 0.35 : 1}
                  className="commit-node-circle"
                />

                {/* Active pulse ring */}
                {isActive && (
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r="15"
                    fill="none"
                    stroke="var(--signal)"
                    strokeWidth="1.5"
                    className="commit-pulse-ring"
                    opacity="0.75"
                  />
                )}

                {/* Head badge at the last node */}
                {n.id === "now" && (
                  <g transform={`translate(${RAIL_X + 18}, ${n.cy - 12})`}>
                    <rect
                      x="0"
                      y="0"
                      width="80"
                      height="22"
                      rx="4"
                      fill="var(--signal)"
                    />
                    <text
                      x="40"
                      y="15"
                      textAnchor="middle"
                      fill="var(--on-signal)"
                      fontSize="10"
                      fontFamily="var(--font-geist-mono), monospace"
                      fontWeight="700"
                    >
                      HEAD → now
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Column of Unlocked Skill Icons landing next to each commit node ("files changed") */}
        <div className="commit-skills-column">
          {nodes.map((n) => {
            const isActive = n.index === activeIndex;
            const isFlashing = flashingChapterId === n.id;

            if (n.unlockedSkills.length === 0) return null;

            return (
              <div
                key={`skills-${n.id}`}
                className={`chapter-unlocked-icons${isActive ? " is-active" : ""}${
                  isFlashing ? " is-flashing" : ""
                }`}
                style={{
                  top: `${n.cy - 14}px`,
                  left: "14px",
                }}
              >
                {n.unlockedSkills.map((s, sIdx) => (
                  <div
                    key={s.name}
                    className="unlocked-skill-badge"
                    title={`Unlocked in this chapter: ${s.name}`}
                    style={{
                      animationDelay: `${sIdx * 70}ms`,
                    }}
                  >
                    <div className="unlocked-icon-wrapper" style={{ ["--c" as string]: s.color }}>
                      <SkillIcon name={s.icon} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

