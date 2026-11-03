"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { CHAPTERS, Chapter } from "@/lib/story";
import CommitGraph from "./CommitGraph";
import ChapterDetail from "./ChapterDetail";
import StoryHeader, { StoryThreadsFooter } from "./StoryHeader";
import SkillIcon from "@/components/SkillIcon";

export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [flashingChapterId, setFlashingChapterId] = useState<string | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  // Listen to hash / custom trigger for "See in story"
  useEffect(() => {
    const handleTrigger = (e: CustomEvent<{ chapterId: string }>) => {
      const chIndex = CHAPTERS.findIndex((c) => c.id === e.detail.chapterId);
      if (chIndex !== -1) {
        scrollToChapter(chIndex);
        setFlashingChapterId(e.detail.chapterId);
        setTimeout(() => setFlashingChapterId(null), 2500);
      }
    };

    window.addEventListener("see-in-story" as any, handleTrigger);
    return () => window.removeEventListener("see-in-story" as any, handleTrigger);
  }, []);

  // Scroll listener with requestAnimationFrame
  useEffect(() => {
    let rafId: number | null = null;
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const rect = section.getBoundingClientRect();
        const totalHeight = rect.height - window.innerHeight;

        if (totalHeight <= 0) return;

        // Progress 0..1 through the pinned section
        const rawProgress = -rect.top / totalHeight;
        const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);

        const count = CHAPTERS.length;
        const newIndex = Math.min(
          Math.floor(clampedProgress * count),
          count - 1
        );

        // Update CSS variables on the section
        section.style.setProperty("--story-p", clampedProgress.toFixed(4));
        section.style.setProperty("--story-i", newIndex.toString());

        setProgress(clampedProgress);
        setActiveIndex(newIndex);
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

  // Smooth scroll to a specific chapter
  const scrollToChapter = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;

    const count = CHAPTERS.length;
    const rect = section.getBoundingClientRect();
    const scrollY = window.scrollY;
    const sectionTop = scrollY + rect.top;
    const totalHeight = rect.height - window.innerHeight;

    // Target scroll position for the chapter
    const targetScroll = sectionTop + (index / (count - 1)) * totalHeight;
    window.scrollTo({
      top: targetScroll,
      behavior: "smooth",
    });
  }, []);

  const activeChapter: Chapter = CHAPTERS[activeIndex] || CHAPTERS[0];

  return (
    <section
      id="story"
      ref={sectionRef}
      className={`story-main-section${isReducedMotion ? " is-reduced-motion" : ""}`}
      style={{
        // Height calculated for pinned scroll stage: 9 chapters * 90vh
        height: isReducedMotion ? "auto" : `${CHAPTERS.length * 90}vh`,
      }}
      aria-label="Story and career commit log"
    >
      {/* =========================================================================
          DESKTOP PINNED STAGE (>= 1000px)
          ========================================================================= */}
      <div className="story-pinned-stage">
        {/* Stage Header with Ticks & Rolling Tickers */}
        <StoryHeader
          activeIndex={activeIndex}
          onSelectChapter={scrollToChapter}
        />

        {/* Main Two-Column Stage Container */}
        <div className="story-columns-grid">
          {/* Left Column: Commit Graph (~46%) */}
          <div className="story-graph-col">
            <CommitGraph
              activeIndex={activeIndex}
              progress={progress}
              onSelectChapter={scrollToChapter}
              flashingChapterId={flashingChapterId}
            />
          </div>

          {/* Right Column: Chapter Detail (~54%) */}
          <div className="story-detail-col">
            <ChapterDetail
              chapter={activeChapter}
              isLampActive={activeIndex >= 1}
            />
          </div>
        </div>

        {/* Quiet "Throughout" strip at bottom */}
        <StoryThreadsFooter activeIndex={activeIndex} />
      </div>

      {/* =========================================================================
          MOBILE / REDUCED-MOTION UNPINNED FALLBACK (< 1000px)
          ========================================================================= */}
      <div className="story-mobile-flow">
        {/* Sticky Mobile Counters Bar */}
        <div className="mobile-counters-bar font-mono">
          <div className="mobile-counter-item">
            <span className="mob-label">Skills:</span>
            <span className="mob-val">{CHAPTERS.slice(0, activeIndex + 1).reduce((acc, c) => acc + c.unlocks.length, 0)}/30</span>
          </div>
          <div className="mobile-counter-item">
            <span className="mob-label">Months:</span>
            <span className="mob-val">{activeIndex}</span>
          </div>
        </div>

        {/* Vertical list of chapters */}
        <div className="mobile-chapters-list">
          {CHAPTERS.map((ch, idx) => (
            <div key={ch.id} id={`chapter-${ch.id}`} className="mobile-chapter-item">
              <div className="mobile-rail-marker">
                <span className="mobile-rail-dot" />
                <span className="mobile-rail-line" />
              </div>
              <div className="mobile-chapter-content">
                <ChapterDetail chapter={ch} isLampActive={idx >= 1} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

