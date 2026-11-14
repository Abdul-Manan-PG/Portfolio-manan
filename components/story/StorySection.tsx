"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  CHAPTERS,
  THREADS,
  formatChapterDateRange,
  type Chapter,
} from "@/lib/story";
import { SKILLS } from "@/lib/skills";
import SkillIcon from "@/components/SkillIcon";
import InteractiveTerminal from "./InteractiveTerminal";
import ConstellationRadar from "./ConstellationRadar";
import { CHAPTER_CODE_MAP } from "@/lib/story-snippets";

/**
 * StorySection Component
 * 
 * Features:
 * - Wide horizontal layout for optimal storytelling (no 50% split squishing)
 * - Orthogonal circuit line flowing from vertical order into horizontal rail
 * - Dynamic scroll illumination: text and circuit follow the line's arrival
 * - Smooth dimming of past/future milestones so focus remains locked on active chapter
 * - Direct deep-links to projects in /projects#project-${slug}
 * - Quick-jump sticky chapter HUD for seamless timeline navigation
 */
export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [chapterProgresses, setChapterProgresses] = useState<number[]>(
    () => CHAPTERS.map(() => 0)
  );

  const zeroChapter = CHAPTERS[0];
  const timelineChapters = CHAPTERS.slice(1);

  // Smooth scroll tracking without layout thrashing
  useEffect(() => {
    let rafId: number | null = null;
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const windowH = window.innerHeight;
        // Focal center line in the viewport where stories are read
        const focalY = windowH * 0.45;

        const stageEls = Array.from(
          section.querySelectorAll<HTMLElement>(".chronicle-station")
        );
        if (stageEls.length === 0) return;

        const progresses: number[] = [];
        let currentActive = 0;
        let minDistanceToCenter = Infinity;

        stageEls.forEach((el, idx) => {
          const rect = el.getBoundingClientRect();
          const cardCenter = rect.top + rect.height * 0.35;
          const distToFocal = cardCenter - focalY;

          // Progress calculation: 0 when well below focal zone, 100 when reached
          // Transitions across a smooth 320px window
          const enterThreshold = windowH * 0.75;
          const fullThreshold = focalY;
          let p = 0;

          if (rect.top <= fullThreshold) {
            p = 100;
          } else if (rect.top < enterThreshold) {
            p = Math.round(
              ((enterThreshold - rect.top) / (enterThreshold - fullThreshold)) * 100
            );
          } else {
            p = 0;
          }
          progresses.push(p);

          // Find the chapter closest to the focal reading center
          const absDist = Math.abs(distToFocal);
          if (rect.top <= focalY + 120 && rect.bottom >= focalY - 80) {
            if (absDist < minDistanceToCenter) {
              minDistanceToCenter = absDist;
              currentActive = idx;
            }
          }
        });

        // Fallback for current active if none strictly intersected
        if (minDistanceToCenter === Infinity) {
          const firstVisible = progresses.findIndex((p) => p > 0 && p < 100);
          if (firstVisible !== -1) {
            currentActive = firstVisible;
          } else {
            const lastCompleted = progresses.map((p, i) => (p >= 100 ? i : -1)).filter((i) => i >= 0).pop();
            currentActive = lastCompleted !== undefined ? lastCompleted : 0;
          }
        }

        setActiveChapterIndex(currentActive);
        setChapterProgresses(progresses);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToChapter = (chapterId: string) => {
    const el = document.getElementById(`chronicle-${chapterId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="story-tree-section"
      aria-label="My Journey from May 2024 to present"
    >
      {/* Invisible anchor for backward compatibility */}
      <span id="story" style={{ position: "absolute", top: 0 }} aria-hidden="true" />

      {/* Floating Chapter HUD / Mini Navigator */}
      <div className="chronicle-hud font-mono">
        <div className="hud-pill">
          <button
            type="button"
            className="hud-nav-btn prev"
            onClick={() => {
              if (activeChapterIndex > 0) {
                scrollToChapter(CHAPTERS[activeChapterIndex - 1].id);
              }
            }}
            disabled={activeChapterIndex === 0}
            aria-label="Previous chapter"
            title="Previous chapter"
          >
            ←
          </button>

          <span className="hud-pulse" />
          <span className="hud-meta">
            CH {String(activeChapterIndex + 1).padStart(2, "0")}/{CHAPTERS.length}:
          </span>
          <span className="hud-title">{CHAPTERS[activeChapterIndex]?.title || "Chronicle"}</span>

          {/* Quick chapter jump dots */}
          <div className="hud-dots-track" role="tablist" aria-label="Chapter jump dots">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`hud-dot-btn${idx === activeChapterIndex ? " active" : idx < activeChapterIndex ? " passed" : ""}`}
                onClick={() => scrollToChapter(ch.id)}
                title={`${ch.title} (${formatChapterDateRange(ch)})`}
                aria-label={`Jump to Chapter ${idx + 1}: ${ch.title}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="hud-nav-btn next"
            onClick={() => {
              if (activeChapterIndex < CHAPTERS.length - 1) {
                scrollToChapter(CHAPTERS[activeChapterIndex + 1].id);
              }
            }}
            disabled={activeChapterIndex === CHAPTERS.length - 1}
            aria-label="Next chapter"
            title="Next chapter"
          >
            →
          </button>

          <ConstellationRadar activeChapterIndex={activeChapterIndex} />
        </div>
      </div>

      <div className="section-container">
        {/* Section Header */}
        <div className="story-tree-header">
          <div className="projects-back-bar" style={{ marginBottom: "20px" }}>
            <Link href="/#projects" className="projects-back-btn font-mono">
              <span aria-hidden="true">←</span> Back to Projects
            </Link>
          </div>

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

          {/* Chapter 0: Zero Origin Milestone */}
          <div
            id="chronicle-zero"
            className={`chronicle-station station-zero ${
              activeChapterIndex === 0 ? "is-active" : activeChapterIndex > 0 ? "is-past" : ""
            }`}
          >
            <article className="chronicle-card card-zero-origin">
              <div className="station-card-top">
                <span className="station-time-pill font-mono">MAY 2024</span>
                <span className="station-commit-tag font-mono">
                  <span className="commit-prefix">commit: </span>
                  <span>"{zeroChapter.commit}"</span>
                </span>
              </div>

              <div className="card-headline-wrap">
                <h3 className="station-title">
                  {zeroChapter.title}
                  <span className="terminal-caret" aria-hidden="true">_</span>
                </h3>
                {zeroChapter.headline && (
                  <div className="station-headline font-mono">{zeroChapter.headline}</div>
                )}
              </div>

              <div className="station-narrative-box">
                <div className="narrative-label font-mono">THE JOURNEY AT THIS STEP</div>
                <p className="narrative-body">{zeroChapter.story || zeroChapter.line}</p>
              </div>

              {zeroChapter.breakthrough && (
                <div className="station-breakthrough-box">
                  <span className="breakthrough-quote-mark" aria-hidden="true">“</span>
                  <div className="breakthrough-content">
                    <span className="breakthrough-label font-mono">ENGINEERING BREAKTHROUGH</span>
                    <p className="breakthrough-text">{zeroChapter.breakthrough}</p>
                  </div>
                </div>
              )}

              {CHAPTER_CODE_MAP["zero"] && (
                <InteractiveTerminal
                  file={CHAPTER_CODE_MAP["zero"].file}
                  artifact={CHAPTER_CODE_MAP["zero"].artifact}
                  commit={zeroChapter.commit}
                  chapterTitle={zeroChapter.title}
                />
              )}

              {/* Physical Genesis Socket anchoring trunk line */}
              <div className="zero-bottom-port" aria-hidden="true">
                <span className="zero-port-core" />
              </div>
            </article>
          </div>
        </div>

        {/* Continuous Pipeline Stream: Vertical line flowing down, turning into horizontal rails */}
        <div className="chronicle-pipeline-canvas">
          {timelineChapters.map((ch, idx) => {
            const chapterIndex = idx + 1;
            const unlockedSkills = SKILLS.filter((s) => ch.unlocks.includes(s.name));
            const dateRange = formatChapterDateRange(ch);
            const progress = chapterProgresses[chapterIndex] || 0;
            const isActive = activeChapterIndex === chapterIndex;
            const isPast = activeChapterIndex > chapterIndex;

            return (
              <div
                key={ch.id}
                id={`chronicle-${ch.id}`}
                className={`chronicle-station station-node ${
                  isActive ? "is-active" : isPast ? "is-past" : ""
                }`}
                data-index={chapterIndex}
              >
                {/* Vertical Incoming Conduit connecting previous node to this card */}
                <div className="conduit-vertical-in" aria-hidden="true">
                  <span className="conduit-line" />
                  <span
                    className="conduit-progress"
                    style={{
                      height: `${progress}%`,
                    }}
                  />
                  <div className="conduit-junction-node">
                    <span className="junction-core" />
                    {isActive && <span className="junction-pulse" />}
                  </div>
                </div>

                {/* Wide Horizontal Chronicle Card */}
                <article className="chronicle-card horizontal-story-card">
                  {/* Horizontal Circuit Rail traversing the card top */}
                  <div className="card-circuit-rail" aria-hidden="true">
                    <span className="rail-track" />
                    <span
                      className="rail-signal-beam"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>

                  {/* Header Row: Chapter ID, Timing & Git Commit */}
                  <div className="station-card-top">
                    <div className="station-header-left">
                      <span className="station-chapter-num font-mono">
                        CHAPTER {String(chapterIndex + 1).padStart(2, "0")} / {CHAPTERS.length}
                      </span>
                      <span className="station-time-pill font-mono">{dateRange}</span>
                    </div>

                    <span className="station-commit-tag font-mono" title={ch.commit}>
                      <span className="commit-prefix">commit: </span>
                      <span>"{ch.commit}"</span>
                    </span>
                  </div>

                  {/* Title & Architectural Headline */}
                  <div className="card-headline-wrap">
                    <h3 className="station-title">{ch.title}</h3>
                    {ch.headline && (
                      <div className="station-headline font-mono">{ch.headline}</div>
                    )}
                  </div>

                  {/* 2-Column Responsive Story Grid: Story on Left, Technical Proof on Right */}
                  <div className="card-content-grid">
                    {/* Left Column: Full Narrative Journey & Breakthrough */}
                    <div className="story-left-col">
                      <div className="station-narrative-box">
                        <div className="narrative-label font-mono">THE CHRONICLE AT THIS MILESTONE</div>
                        <p className="narrative-body">{ch.story || ch.line}</p>
                      </div>

                      {ch.breakthrough && (
                        <div className="station-breakthrough-box">
                          <span className="breakthrough-quote-mark" aria-hidden="true">“</span>
                          <div className="breakthrough-content">
                            <span className="breakthrough-label font-mono">ENGINEERING BREAKTHROUGH</span>
                            <p className="breakthrough-text">{ch.breakthrough}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Concepts Mastered, Skills Unlocked, Shipped Systems */}
                    <div className="story-right-col">
                      {/* Concepts Mastered */}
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

                      {/* Skills Unlocked */}
                      {unlockedSkills.length > 0 && (
                        <div className="station-skills-group">
                          <div className="group-label font-mono">
                            SKILLS UNLOCKED (+{unlockedSkills.length})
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

                      {/* Shipped Systems in this Era */}
                      {ch.built.length > 0 && (
                        <div className="station-built-group">
                          <div className="group-label font-mono">
                            SYSTEMS SHIPPED IN THIS ERA ({ch.built.length})
                          </div>
                          <div className="built-items-list">
                            {ch.built.map((b, bIdx) => (
                              <div key={bIdx} className="built-project-item">
                                <div className="built-project-header">
                                  <span className="built-project-name">{b.name}</span>
                                  {b.slug ? (
                                    <Link
                                      href={`/projects#project-${b.slug}`}
                                      className="built-view-link font-mono"
                                      data-cursor="hover"
                                    >
                                      View Project ↗
                                    </Link>
                                  ) : b.private ? (
                                    <span className="built-private-badge font-mono">
                                      Private Repository
                                    </span>
                                  ) : null}
                                </div>
                                {b.note && <p className="built-project-note">{b.note}</p>}
                                <div className="built-project-stack">
                                  {b.stack.map((st, stIdx) => (
                                    <span key={stIdx} className="stack-mini-icon" title={st}>
                                      <SkillIcon name={st} />
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interactive Code Terminal & Playable Lab */}
                  {CHAPTER_CODE_MAP[ch.id] && (
                    <div id={CHAPTER_CODE_MAP[ch.id].artifact === "guess" ? "labs" : undefined}>
                      <InteractiveTerminal
                        file={CHAPTER_CODE_MAP[ch.id].file}
                        artifact={CHAPTER_CODE_MAP[ch.id].artifact}
                        commit={ch.commit}
                        chapterTitle={ch.title}
                      />
                    </div>
                  )}

                  {/* Outgoing port at card bottom */}
                  <div className="card-bottom-exit-port" aria-hidden="true">
                    <span className="exit-port-dot" />
                  </div>
                </article>
              </div>
            );
          })}

          {/* Continuous Roots Station */}
          <div className="chronicle-station station-roots" id="chronicle-roots">
            <div className="conduit-vertical-in" aria-hidden="true">
              <span className="conduit-line" />
              <span className="conduit-progress" style={{ height: "100%" }} />
              <div className="conduit-junction-node">
                <span className="junction-core" />
              </div>
            </div>

            <article className="chronicle-card roots-card-inner">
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
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
