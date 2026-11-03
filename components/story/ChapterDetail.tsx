"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Chapter, formatChapterDateRange } from "@/lib/story";
import SkillIcon from "@/components/SkillIcon";

interface ChapterDetailProps {
  chapter: Chapter;
  isLampActive?: boolean;
}

export default function ChapterDetail({ chapter, isLampActive }: ChapterDetailProps) {
  const dateRangeStr = useMemo(() => formatChapterDateRange(chapter), [chapter]);

  // Split line into words for word-by-word text-generate blur reveal
  const words = useMemo(() => chapter.line.split(" "), [chapter.line]);

  const isZero = chapter.id === "zero";
  const isWeb = chapter.id === "web";

  return (
    <article
      className={`chapter-detail-card chapter-${chapter.id}${isZero ? " is-chapter-zero" : ""}${
        isWeb && isLampActive ? " is-lamp-active" : ""
      }`}
      aria-label={`Chapter: ${chapter.title}`}
    >
      {/* Lamp Effect Beam (widens from caret down the rail in chapter 1) */}
      {isWeb && <div className="story-lamp-beam" aria-hidden="true" />}

      {/* 1. Header meta: Date range & Git Commit message */}
      <div className="chapter-meta-row font-mono">
        <span className="chapter-date-badge">{dateRangeStr}</span>
        <span className="chapter-meta-divider">•</span>
        <span className="chapter-commit-pill" title={chapter.commit}>
          <span className="commit-cmd-prefix">git commit -m </span>
          <span className="commit-msg-text">"{chapter.commit}"</span>
        </span>
      </div>

      {/* 2. Chapter Title */}
      <h3 className="chapter-title">
        {chapter.title}
        {isZero && <span className="blinking-caret" aria-hidden="true">_</span>}
      </h3>

      {/* 3. Narrative Line (Word-by-word text-generate reveal) */}
      <p className="chapter-narrative-line">
        {words.map((word, wIdx) => (
          <span
            key={wIdx}
            className="reveal-word"
            style={{
              animationDelay: `${wIdx * 35}ms`,
            }}
          >
            {word}{" "}
          </span>
        ))}
      </p>

      {/* 4. Learned Section (Chips) */}
      {chapter.learned.length > 0 && (
        <div className="chapter-block chapter-learned-block">
          <div className="block-label font-mono">LEARNED</div>
          <div className="learned-chips-grid">
            {chapter.learned.map((item, idx) => (
              <div key={idx} className="learned-chip">
                {item.icon && (
                  <span className="chip-icon">
                    <SkillIcon name={item.icon} />
                  </span>
                )}
                <span className="chip-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Built Section (Project Cards) */}
      {chapter.built.length > 0 && (
        <div className="chapter-block chapter-built-block">
          <div className="block-label font-mono">BUILT</div>
          <div className="built-items-list">
            {chapter.built.map((b, idx) => {
              const projectAnchor = b.slug ? `/projects#project-${b.slug}` : undefined;

              return (
                <div key={idx} className="built-item-card">
                  <div className="built-card-header">
                    <div className="built-name-group">
                      <h4 className="built-name">{b.name}</h4>
                      {b.private && (
                        <span className="private-badge font-mono">Private repository</span>
                      )}
                    </div>

                    <div className="built-actions-group">
                      {projectAnchor && (
                        <Link
                          href={projectAnchor}
                          className="built-link-btn see-project font-mono"
                          data-cursor="hover"
                        >
                          See on projects page <span aria-hidden="true">→</span>
                        </Link>
                      )}
                      {b.github && (
                        <a
                          href={b.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="built-link-btn github font-mono"
                          data-cursor="hover"
                          title="View repository on GitHub"
                        >
                          <SkillIcon name="github" />
                          <span>GitHub</span>
                          <span className="arrow-glyph" aria-hidden="true">↗</span>
                        </a>
                      )}
                      {b.live && (
                        <a
                          href={b.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="built-link-btn live font-mono"
                          data-cursor="hover"
                          title="Visit live deployment"
                        >
                          <span>Visit live</span>
                          <span className="arrow-glyph" aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {b.note && <p className="built-note">{b.note}</p>}

                  {/* Stack icons (24px) */}
                  <div className="built-stack-icons" aria-label={`Built with: ${b.stack.join(", ")}`}>
                    {b.stack.map((techKey) => (
                      <span
                        key={techKey}
                        className="built-tech-icon"
                        title={techKey}
                      >
                        <SkillIcon name={techKey} />
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}

