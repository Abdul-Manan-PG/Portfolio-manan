"use client";

import React, { useMemo } from "react";
import { CHAPTERS, getSkillsUnlockedCount, getMonthsSinceZero, THREADS } from "@/lib/story";

interface StoryHeaderProps {
  activeIndex: number;
  onSelectChapter: (index: number) => void;
}

export default function StoryHeader({ activeIndex, onSelectChapter }: StoryHeaderProps) {
  const currentSkillsCount = useMemo(() => getSkillsUnlockedCount(activeIndex), [activeIndex]);
  const currentMonthsCount = useMemo(() => getMonthsSinceZero(activeIndex), [activeIndex]);

  return (
    <header className="story-stage-header">
      {/* Top progress rail with one tick per chapter */}
      <nav className="story-ticks-rail" aria-label="Story chapter navigation">
        {CHAPTERS.map((ch, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;

          return (
            <button
              key={ch.id}
              type="button"
              className={`story-tick-btn${isActive ? " is-active" : ""}${
                isPassed ? " is-passed" : ""
              }`}
              onClick={() => onSelectChapter(idx)}
              aria-label={`Jump to chapter: ${ch.title}`}
              aria-current={isActive ? "step" : undefined}
              data-cursor="hover"
            >
              <span className="tick-dot" />
              <span className="tick-tooltip font-mono">{ch.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Live Rolling Counters */}
      <div className="story-counters-row font-mono">
        <div className="story-counter-item">
          <span className="counter-label">Skills unlocked</span>
          <span className="counter-number">
            <span className="ticker-digit">{currentSkillsCount}</span>
            <span className="ticker-total"> / 30</span>
          </span>
        </div>

        <div className="story-counter-sep" aria-hidden="true">/</div>

        <div className="story-counter-item">
          <span className="counter-label">Months since zero</span>
          <span className="counter-number">
            <span className="ticker-digit">{currentMonthsCount}</span>
          </span>
        </div>
      </div>
    </header>
  );
}

/** Throughout threads footer component */
export function StoryThreadsFooter({ activeIndex }: { activeIndex: number }) {
  // Revealed from chapter 3 on (0-indexed: 2 or 3)
  const isVisible = activeIndex >= 2;

  return (
    <div
      className={`story-threads-strip font-mono${isVisible ? " is-visible" : ""}`}
      aria-label="Continuous throughout skills"
    >
      <div className="threads-container">
        {THREADS.map((thread, idx) => (
          <div key={idx} className="thread-item">
            <span className="thread-skills">{thread.skills.join(" and ")}:</span>
            <span className="thread-note">{thread.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

