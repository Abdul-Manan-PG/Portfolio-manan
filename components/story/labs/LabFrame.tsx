"use client";

import React, { useState } from "react";

export interface LabFrameProps {
  title: string;
  badge: string;
  concept: string;
  rules: string[];
  bestScoreLabel?: string;
  bestScoreValue?: string | number;
  onReset?: () => void;
  children: React.ReactNode;
}

export default function LabFrame({
  title,
  badge,
  concept,
  rules,
  bestScoreLabel,
  bestScoreValue,
  onReset,
  children,
}: LabFrameProps) {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="lab-frame-wrapper font-mono">
      {/* Top Header Bar */}
      <div className="lab-frame-header">
        <div className="lab-frame-header-left">
          <div className="lab-pulse-indicator" title="Live sandbox ready">
            <span className="lab-pulse-dot" />
            <span className="lab-badge-text">{badge}</span>
          </div>
          <div className="lab-title-group">
            <span className="lab-title-text">{title}</span>
            <span className="lab-concept-tag">{concept}</span>
          </div>
        </div>

        <div className="lab-frame-header-right">
          {bestScoreLabel && bestScoreValue !== undefined && (
            <div className="lab-score-pill">
              <span className="score-label">{bestScoreLabel}:</span>
              <span className="score-val">{bestScoreValue}</span>
            </div>
          )}

          <button
            type="button"
            className={`lab-header-btn rules-btn${showRules ? " is-active" : ""}`}
            onClick={() => setShowRules((prev) => !prev)}
            aria-expanded={showRules}
            title="Toggle Engineering Rules & Context"
          >
            <span>{showRules ? "Hide Rules" : "Rules ℹ"}</span>
          </button>

          {onReset && (
            <button
              type="button"
              className="lab-header-btn reset-btn"
              onClick={onReset}
              title="Reset lab to initial state"
            >
              <span>Reset ↺</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Engineering Rules Panel */}
      {showRules && (
        <div className="lab-rules-drawer">
          <div className="rules-header">
            <span className="rules-heading-tag">// COMPUTER SCIENCE FOUNDATION</span>
            <span className="rules-close-hint" onClick={() => setShowRules(false)}>
              ✕ close
            </span>
          </div>
          <ul className="rules-list">
            {rules.map((rule, idx) => (
              <li key={idx} className="rule-item">
                <span className="rule-marker">0{idx + 1}.</span>
                <span className="rule-text">{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Interactive Lab Body */}
      <div className="lab-frame-body">{children}</div>

      {/* Bottom Diagnostic Footer */}
      <div className="lab-frame-footer">
        <span className="lab-footer-status">
          <span className="footer-dot" /> CLIENT RUNTIME · CLIENT-SIDE SANDBOX
        </span>
        <span className="lab-footer-hint">Direct state machine execution</span>
      </div>
    </div>
  );
}
