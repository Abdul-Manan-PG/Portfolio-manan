"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import type { StoryFile, StoryArtifact } from "@/lib/story-snippets";

function LabLoadingSkeleton({ name }: { name: string }) {
  return (
    <div
      className="font-mono text-xs"
      style={{
        padding: "32px 16px",
        textAlign: "center",
        color: "var(--muted)",
        background: "var(--surface)",
        borderRadius: "8px",
        border: "1px solid var(--line)",
      }}
    >
      <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
        <span
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            backgroundColor: "var(--signal)",
            animation: "pulse 1s infinite",
          }}
        />
        <span>Initializing sandbox runtime for {name}...</span>
      </div>
    </div>
  );
}

// Lazy loaded lab components
const GuessGameLab = dynamic(() => import("./labs/GuessGameLab"), {
  loading: () => <LabLoadingSkeleton name="Number Guessing Engine" />,
  ssr: false,
});
const PointerMemoryLab = dynamic(() => import("./labs/PointerMemoryLab"), {
  loading: () => <LabLoadingSkeleton name="C++ Memory Visualizer" />,
  ssr: false,
});
const SnakeGameLab = dynamic(() => import("./labs/SnakeGameLab"), {
  loading: () => <LabLoadingSkeleton name="Assembly Snake Engine" />,
  ssr: false,
});
const PuzzleSolverLab = dynamic(() => import("./labs/PuzzleSolverLab"), {
  loading: () => <LabLoadingSkeleton name="8-Puzzle A* Engine" />,
  ssr: false,
});

interface InteractiveTerminalProps {
  file: StoryFile;
  artifact?: StoryArtifact;
  commit: string;
  chapterTitle: string;
}

export default function InteractiveTerminal({
  file,
  artifact,
  commit,
  chapterTitle,
}: InteractiveTerminalProps) {
  const [activeTab, setActiveTab] = useState<"code" | "lab">("code");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(file.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const lines = file.code.split("\n");

  return (
    <div className="station-editor-card font-mono">
      {/* Editor Window Bar */}
      <div className="editor-top-bar">
        <div className="editor-dots-group" aria-hidden="true">
          <span className="window-dot red" />
          <span className="window-dot yellow" />
          <span className="window-dot green" />
        </div>

        {/* Tab buttons */}
        <div className="editor-tabs-group">
          <button
            type="button"
            className={`editor-tab-btn${activeTab === "code" ? " is-active" : ""}`}
            onClick={() => setActiveTab("code")}
          >
            <span>{file.name}</span>
          </button>

          {artifact && (
            <button
              type="button"
              className={`editor-tab-btn lab-tab-btn${activeTab === "lab" ? " is-active" : ""}`}
              onClick={() => setActiveTab("lab")}
            >
              <span className="play-icon">▶</span>
              <span>Play Lab</span>
            </button>
          )}
        </div>

        {/* Action button */}
        <button
          type="button"
          onClick={handleCopy}
          className="editor-copy-btn"
          title="Copy code snippet"
          aria-label="Copy code snippet"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>

      {/* Editor Body */}
      <div className="editor-body">
        {activeTab === "code" ? (
          <div className="code-view-container">
            <div className="code-lines-block">
              {lines.map((line, idx) => (
                <div key={idx} className="code-line-row">
                  <span className="line-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span className="line-code">{line}</span>
                </div>
              ))}
            </div>

            {/* Terminal commit line */}
            <div className="editor-commit-shelf">
              <span className="commit-dollar" aria-hidden="true">$</span>
              <span className="commit-cmd">git commit -m "{commit}"</span>
            </div>
          </div>
        ) : (
          <div className="lab-view-container">
            {artifact === "guess" && <GuessGameLab />}
            {artifact === "pointer" && <PointerMemoryLab />}
            {artifact === "snake" && <SnakeGameLab />}
            {artifact === "puzzle" && <PuzzleSolverLab />}
          </div>
        )}
      </div>
    </div>
  );
}
